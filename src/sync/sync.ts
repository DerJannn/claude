// Synchronisierung mit Firebase (Firestore).
//
// Prinzip:
//  - Die lokale Datenbank (Dexie) bleibt die Quelle für die Oberfläche.
//  - Jede lokale Änderung wird zusätzlich nach /users/<uid>/<tasks|links>/<id> geschrieben.
//    Firestore puffert das offline selbst und schickt es, sobald wieder Netz da ist.
//  - Ein "Listener" empfängt Änderungen anderer Geräte und schreibt sie in Dexie.
//  - Konflikte: Der Stand mit dem neueren updatedAt gewinnt (pro Aufgabe/Link).
//
// Firebase wird erst geladen, wenn eine Konfiguration eingetragen ist
// (dynamischer Import) – ohne Sync bleibt die App klein und schnell.

import type { Firestore, Unsubscribe } from 'firebase/firestore';
import type { Auth } from 'firebase/auth';
import { db } from '../db/db';
import type { Link, Task } from '../db/types';
import { firebaseConfig } from '../firebase-config';
import { getSyncState, setSyncState } from './status';

type Coll = 'tasks' | 'links';
type Item = Task | Link;
const COLLS: Coll[] = ['tasks', 'links'];

let fs: Firestore | null = null;
let auth: Auth | null = null;
let uid: string | null = null;
let unsubscribers: Unsubscribe[] = [];
/** true direkt nach einer Anmeldung: lokale Daten einmalig hochladen/zusammenführen */
let mergeOnNextLogin = false;
/** Je Sammlung: hat der Server schon geantwortet? (für den Status offline/synchron) */
const serverSeen: Record<Coll, boolean> = { tasks: false, links: false };
const pending: Record<Coll, boolean> = { tasks: false, links: false };
/**
 * IDs, deren Änderung gerade erst an Firestore übergeben wird. Kommt genau in diesem
 * Moment ein Server-Stand an, kennt er sie noch nicht – dann nichts überschreiben,
 * sonst würde eine neue Aufgabe kurz verschwinden bzw. eine gelöschte wieder auftauchen.
 */
const inFlight = new Set<string>();

const fsModule = () => import('firebase/firestore');
const authModule = () => import('firebase/auth');

/** Beim App-Start aufrufen. */
// Für automatische Tests: Emulator mit Demo-Projekt statt echter Konfiguration.
const config = import.meta.env.VITE_FIREBASE_EMULATOR ? { apiKey: 'demo-key', projectId: 'demo-uni' } : firebaseConfig;

export async function initSync() {
  if (!config) {
    setSyncState({ kind: 'disabled' });
    return;
  }
  try {
    const [{ initializeApp }, f, a] = await Promise.all([import('firebase/app'), fsModule(), authModule()]);
    const app = initializeApp(config);
    // Offline-Cache von Firestore in IndexedDB -> Änderungen gehen offline nicht verloren.
    fs = f.initializeFirestore(app, {
      localCache: f.persistentLocalCache({ tabManager: f.persistentMultipleTabManager() }),
    });
    if (import.meta.env.VITE_FIREBASE_EMULATOR) {
      // Nur für automatische Tests mit dem lokalen Firebase-Emulator
      f.connectFirestoreEmulator(fs, '127.0.0.1', 8080);
    }
    auth = a.getAuth(app);
    if (import.meta.env.VITE_FIREBASE_EMULATOR) a.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    // Login bleibt gespeichert (auch nach Neustart der App).
    await a.setPersistence(auth, a.indexedDBLocalPersistence);
    a.onAuthStateChanged(auth, (user) => {
      stopListening();
      uid = user?.uid ?? null;
      if (!user) {
        setSyncState({ kind: 'signedOut' });
        return;
      }
      setSyncState({ kind: 'signedIn', email: user.email ?? '', phase: 'syncing' });
      const merge = mergeOnNextLogin;
      mergeOnNextLogin = false;
      (merge ? mergeLocalIntoRemote() : Promise.resolve())
        .catch((e) => reportError(e))
        .finally(() => startListening());
    });
  } catch (e) {
    console.error(e);
    setSyncState({ kind: 'signedOut', error: 'Firebase konnte nicht geladen werden.' });
  }
}

// ---------- Anmelden / Abmelden ----------

export async function signIn(email: string, password: string) {
  if (!auth) return;
  const a = await authModule();
  mergeOnNextLogin = true; // lokale Daten nach dem Login hochladen
  try {
    await a.signInWithEmailAndPassword(auth, email.trim(), password);
  } catch (e) {
    mergeOnNextLogin = false;
    throw new Error(authErrorText(e));
  }
}

export async function resetPassword(email: string) {
  if (!auth) return;
  const a = await authModule();
  try {
    await a.sendPasswordResetEmail(auth, email.trim());
  } catch (e) {
    throw new Error(authErrorText(e));
  }
}

/** Abmelden: Sync stoppt, die Daten bleiben auf diesem Gerät erhalten. */
export async function signOutSync() {
  if (!auth) return;
  const a = await authModule();
  await a.signOut(auth);
}

function authErrorText(e: unknown): string {
  const code = (e as { code?: string }).code ?? '';
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found'))
    return 'E-Mail oder Passwort falsch.';
  if (code.includes('invalid-email')) return 'Ungültige E-Mail-Adresse.';
  if (code.includes('too-many-requests')) return 'Zu viele Versuche. Bitte kurz warten.';
  if (code.includes('network')) return 'Keine Internetverbindung.';
  return 'Anmeldung fehlgeschlagen (' + code + ').';
}

// ---------- Lokale Änderungen hochladen ----------

async function docRef(c: Coll, id: string) {
  const f = await fsModule();
  return f.doc(fs!, 'users', uid!, c, id);
}

/** Firestore mag keine "undefined"-Werte -> vorher entfernen. */
function clean<T extends object>(item: T): T {
  return JSON.parse(JSON.stringify(item));
}

export function pushDoc(c: Coll, item: Item) {
  if (!fs || !uid) return;
  // Nicht auf die Antwort warten: offline wird die Änderung gepuffert.
  inFlight.add(item.id);
  void (async () => {
    try {
      const f = await fsModule();
      // setDoc trägt die Änderung sofort in den lokalen Firestore-Cache ein
      f.setDoc(await docRef(c, item.id), clean(item)).catch(reportError);
    } finally {
      inFlight.delete(item.id);
    }
  })();
}

export function pushDelete(c: Coll, id: string) {
  if (!fs || !uid) return;
  inFlight.add(id);
  void (async () => {
    try {
      const f = await fsModule();
      f.deleteDoc(await docRef(c, id)).catch(reportError);
    } finally {
      inFlight.delete(id);
    }
  })();
}

/** Nach Backup-Import: Online-Stand komplett durch den Backup-Stand ersetzen. */
export async function pushReplaceAll(data: { tasks: Task[]; links: Link[] }) {
  if (!fs || !uid) return;
  const f = await fsModule();
  for (const c of COLLS) {
    const items: Item[] = data[c];
    const keep = new Set(items.map((i) => i.id));
    const remote = await f.getDocs(f.collection(fs, 'users', uid, c));
    const ops: ((b: import('firebase/firestore').WriteBatch) => void)[] = [];
    remote.forEach((d) => { if (!keep.has(d.id)) ops.push((b) => b.delete(d.ref)); });
    for (const it of items) {
      const ref = f.doc(fs, 'users', uid, c, it.id);
      ops.push((b) => b.set(ref, clean(it)));
    }
    await commitInChunks(ops);
  }
}

async function commitInChunks(ops: ((b: import('firebase/firestore').WriteBatch) => void)[]) {
  const f = await fsModule();
  // Firestore erlaubt max. 500 Operationen pro Batch.
  for (let i = 0; i < ops.length; i += 400) {
    const batch = f.writeBatch(fs!);
    ops.slice(i, i + 400).forEach((op) => op(batch));
    await batch.commit();
  }
}

/**
 * Direkt nach dem Anmelden: Was nur lokal existiert (oder lokal neuer ist), hochladen.
 * Die Standard-Links legt jedes Gerät beim ersten Start selbst an – gleiche URL
 * wie online bedeutet "derselbe Link", der wird nicht doppelt hochgeladen.
 */
async function mergeLocalIntoRemote() {
  const f = await fsModule();
  const ops: ((b: import('firebase/firestore').WriteBatch) => void)[] = [];
  const localOnlyDuplicates: string[] = [];
  for (const c of COLLS) {
    const remote = await f.getDocs(f.collection(fs!, 'users', uid!, c));
    const remoteById = new Map(remote.docs.map((d) => [d.id, d.data() as Item]));
    const remoteUrls = new Set(c === 'links' ? [...remoteById.values()].map((l) => (l as Link).url) : []);
    const local: Item[] = await (c === 'tasks' ? db.tasks.toArray() : db.links.toArray());
    for (const item of local) {
      const r = remoteById.get(item.id);
      if (!r && c === 'links' && remoteUrls.has((item as Link).url)) {
        localOnlyDuplicates.push(item.id);
        continue;
      }
      if (!r || (item.updatedAt ?? 0) > (r.updatedAt ?? 0)) {
        const ref = f.doc(fs!, 'users', uid!, c, item.id);
        ops.push((b) => b.set(ref, clean(item)));
      }
    }
  }
  await commitInChunks(ops);
  if (localOnlyDuplicates.length) await db.links.bulkDelete(localOnlyDuplicates);
}

// ---------- Änderungen anderer Geräte empfangen ----------

async function startListening() {
  if (!fs || !uid) return;
  const f = await fsModule();
  for (const c of COLLS) {
    serverSeen[c] = false;
    const unsub = f.onSnapshot(
      f.collection(fs, 'users', uid, c),
      { includeMetadataChanges: true },
      async (snap) => {
        const remote = snap.docs.map((d) => d.data() as Item);
        await applyRemote(c, remote, !snap.metadata.fromCache);
        if (!snap.metadata.fromCache) serverSeen[c] = true;
        pending[c] = snap.metadata.hasPendingWrites;
        updatePhase();
      },
      (err) => reportError(err),
    );
    unsubscribers.push(unsub);
  }
}

function stopListening() {
  unsubscribers.forEach((u) => u());
  unsubscribers = [];
}

/**
 * Online-Stand in die lokale Datenbank übernehmen.
 * @param authoritative true = Stand kommt vom Server -> lokal Fehlendes wurde woanders gelöscht.
 *   Bei Daten nur aus dem Offline-Cache löschen wir sicherheitshalber nichts.
 */
async function applyRemote(c: Coll, remote: Item[], authoritative: boolean) {
  const t = c === 'tasks' ? db.tasks : db.links;
  await db.transaction('rw', t, async () => {
    const local = await (t as import('dexie').Table<Item, string>).toArray();
    const localById = new Map(local.map((i) => [i.id, i]));
    const toPut = remote.filter((r) => {
      if (inFlight.has(r.id)) return false;
      const l = localById.get(r.id);
      return !l || (r.updatedAt ?? 0) >= (l.updatedAt ?? 0) && JSON.stringify(l) !== JSON.stringify(r);
    });
    if (toPut.length) await (t as import('dexie').Table<Item, string>).bulkPut(toPut);
    if (authoritative) {
      const remoteIds = new Set(remote.map((r) => r.id));
      const gone = local.filter((l) => !remoteIds.has(l.id) && !inFlight.has(l.id)).map((l) => l.id);
      if (gone.length) await t.bulkDelete(gone);
    }
  });
}

function updatePhase() {
  const s = getSyncState();
  if (s.kind !== 'signedIn') return;
  const phase = COLLS.some((c) => pending[c]) ? 'syncing' : COLLS.every((c) => serverSeen[c]) ? 'synced' : 'offline';
  if (phase !== s.phase || s.error) setSyncState({ ...s, phase, error: undefined });
}

function reportError(e: unknown) {
  console.error('[Sync]', e);
  const s = getSyncState();
  const code = (e as { code?: string }).code ?? '';
  const text = code === 'permission-denied'
    ? 'Keine Berechtigung – sind die Firestore-Regeln eingetragen? (README)'
    : 'Sync-Fehler: ' + ((e as Error).message ?? String(e));
  if (s.kind === 'signedIn') setSyncState({ ...s, error: text });
}
