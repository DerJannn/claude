import { useState } from 'react';
import { useSyncState } from '../../sync/status';
import { resetPassword, signIn, signOutSync } from '../../sync/sync';

// Einstellungen -> Synchronisierung: Anmelden, Status, Abmelden.
export function SyncSection() {
  const s = useSyncState();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const run = async (fn: () => Promise<void>, okText?: string) => {
    setBusy(true);
    setMsg(null);
    try {
      await fn();
      if (okText) setMsg({ ok: true, text: okText });
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };

  let body;
  if (s.kind === 'disabled') {
    body = <p className="small muted">Noch nicht eingerichtet. Die Anleitung steht in der README unter „Synchronisierung“.
      Bis dahin bleiben alle Daten nur auf diesem Gerät.</p>;
  } else if (s.kind === 'loading') {
    body = <p className="small muted">Lädt …</p>;
  } else if (s.kind === 'signedOut') {
    body = (
      <form className="stack" onSubmit={(e) => { e.preventDefault(); run(() => signIn(email, password)); }}>
        <p className="small muted">Melde dich auf allen Geräten mit demselben Konto an, dann haben iPhone und PC immer denselben Stand.</p>
        <input type="email" autoComplete="username" placeholder="E-Mail" value={email} onChange={(e) => setEmail(e.target.value)} autoCapitalize="off" />
        <input type="password" autoComplete="current-password" placeholder="Passwort" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="btn primary" type="submit" disabled={busy || !email || !password}>{busy ? 'Anmelden …' : 'Anmelden'}</button>
        <button className="linklike small" type="button" disabled={busy || !email}
          onClick={() => run(() => resetPassword(email), 'E-Mail zum Zurücksetzen wurde verschickt.')}>Passwort vergessen?</button>
        {s.error && <p className="error small">{s.error}</p>}
      </form>
    );
  } else {
    const label = { synced: '✓ Synchronisiert', syncing: '↻ Wird synchronisiert …', offline: '○ Offline – wird später abgeglichen' }[s.phase];
    body = (
      <div className="stack">
        <p className="small">Angemeldet als <strong>{s.email}</strong></p>
        <p className={`small sync-${s.phase}`}>{label}</p>
        {s.error && <p className="error small">{s.error}</p>}
        <button className="btn" disabled={busy}
          onClick={() => { if (confirm('Abmelden? Die Daten bleiben auf diesem Gerät, werden aber nicht mehr abgeglichen.')) run(signOutSync); }}>
          Abmelden
        </button>
      </div>
    );
  }

  return (
    <section className="section">
      <h2 className="section-title">Synchronisierung</h2>
      <div className="card">
        {body}
        {msg && <p className={msg.ok ? 'ok small' : 'error small'} style={{ marginTop: 10 }}>{msg.text}</p>}
      </div>
    </section>
  );
}
