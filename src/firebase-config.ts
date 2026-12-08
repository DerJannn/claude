import type { FirebaseOptions } from 'firebase/app';

// Zugangsdaten des eigenen Firebase-Projekts (siehe README, Abschnitt "Synchronisierung").
// Diese Werte sind NICHT geheim – sie sagen der App nur, mit welchem Projekt sie
// sprechen soll. Geschützt werden die Daten durch Login + Firestore-Regeln.
//
// Solange hier null steht, läuft die App ohne Sync (nur lokal).
export const firebaseConfig: FirebaseOptions | null = null;
