# Uni-App (HTWK Leipzig)

Persönliche Studien-App als **Progressive Web App (PWA)**: Aufgaben & Fristen,
Stundenplan, Noten und Uni-Links. Läuft auf dem iPhone wie eine echte App –
ohne App Store, offline nutzbar, alle Daten bleiben auf dem Gerät.

**Live:** https://derjannn.github.io/claude/

## Stand

| Bereich | Status |
|---|---|
| Start (Dashboard): Klausur-Countdown, fällige Aufgaben, Schnellzugriff | ✅ |
| Aufgaben: Typen, Priorität, Checkliste, Filter, rot/gelb-Markierung | ✅ |
| Links: editierbar, eingebettet oder in Safari | ✅ |
| Backup (JSON-Export/-Import), Hell/Dunkel | ✅ (Zahnrad auf der Startseite) |
| Sync zwischen iPhone und PC (Firebase) | ✅ nach Einrichtung, siehe unten |
| Datum/Uhrzeit eintippen (`14.12.`, `1430` …) | ✅ |
| Stundenplan inkl. ICS-Import | Schritt 2 |
| Module & Noten, Was-wäre-wenn | Schritt 3 |
| Klausuren & Lernplan | Schritt 4 |
| Mensa, Erinnerungen | Schritt 5/6 |

## Auf dem iPhone installieren

1. Die Live-Adresse oben in **Safari** öffnen (nicht Chrome).
2. Teilen-Symbol (Quadrat mit Pfeil) → **„Zum Home-Bildschirm“** → Hinzufügen.
3. App über das neue Icon starten. Ab jetzt funktioniert sie auch offline.

Updates kommen automatisch: Nach einem neuen Deployment die App einmal
schließen und wieder öffnen (ggf. zweimal).

## Lokal starten (am PC)

Voraussetzung: [Node.js](https://nodejs.org) (Version 20 oder neuer, „LTS“).

```bash
npm install      # einmalig: Bausteine herunterladen
npm run dev      # Entwicklungsserver starten
```

Die Konsole zeigt zwei Adressen, z. B. `Local: http://localhost:5173` und
`Network: http://192.168.178.23:5173`. Die **Network**-Adresse kannst du auf dem
iPhone im selben WLAN öffnen. Hinweis: Über diese http-Adresse funktionieren
Offline-Modus und Installation nicht vollständig (iOS verlangt dafür HTTPS). Zum
echten Testen also die Live-Version nutzen.

Weitere Befehle:

```bash
npm run build    # fertige App nach dist/ bauen (inkl. Typprüfung)
npm run preview  # gebaute App lokal ansehen
```

## Deployment (GitHub Pages, kostenlos)

Das passiert automatisch über `.github/workflows/deploy.yml`:
jeder Push auf den Branch `main` baut die App und veröffentlicht sie.

Einmalige Einrichtung im Repository auf github.com:
**Settings → Pages → Build and deployment → Source: „GitHub Actions“**.

Den Fortschritt siehst du unter dem Reiter **Actions**. Nach ca. 1–2 Minuten ist
die neue Version unter `https://<benutzername>.github.io/<repo-name>/` online.


## Synchronisierung (iPhone ↔ PC) mit Firebase

Ohne Einrichtung bleiben alle Daten nur auf dem jeweiligen Gerät. Mit einem
kostenlosen Firebase-Projekt (Google) haben alle Geräte denselben Stand:
Änderungen erscheinen nach wenigen Sekunden auf den anderen Geräten. Offline
gemachte Änderungen werden abgeglichen, sobald wieder Netz da ist.

### Einmalige Einrichtung (ca. 5 Minuten)

1. **Projekt anlegen:** https://console.firebase.google.com → „Projekt erstellen“ →
   Name z. B. `uni-app` → Google Analytics **aus** → Erstellen.
2. **Datenbank:** Links „Build“ → **Firestore Database** → „Datenbank erstellen“ →
   Standort **`europe-west3 (Frankfurt)`** → „Im Produktionsmodus starten“.
3. **Regeln:** In Firestore den Reiter **Regeln** öffnen, alles ersetzen durch den
   Inhalt der Datei [`firestore.rules`](firestore.rules) → „Veröffentlichen“.
   (Damit kann jeder nur seine eigenen Daten lesen/schreiben.)
4. **Login einschalten:** „Build“ → **Authentication** → „Jetzt starten“ →
   Anbieter **E-Mail/Passwort** → aktivieren → Speichern.
5. **Dein Konto:** Authentication → Reiter **Users** → „Nutzer hinzufügen“ →
   deine E-Mail + ein Passwort.
6. **Fremde Registrierung verhindern (empfohlen):** Authentication → **Einstellungen**
   → „Nutzeraktionen“ → Haken bei „Erstellen (Registrierung) aktivieren“ entfernen.
7. **Domain erlauben:** Authentication → Einstellungen → **Autorisierte Domains** →
   „Domain hinzufügen“ → `derjannn.github.io`.
8. **App registrieren:** Zahnrad oben links → Projekteinstellungen → unten
   „Meine Apps“ → Web-Symbol `</>` → Name `uni-app` → (kein Hosting) → Registrieren.
   Es erscheint ein Block `const firebaseConfig = { apiKey: …, … }`.
9. Diesen Block in [`src/firebase-config.ts`](src/firebase-config.ts) statt `null`
   eintragen und auf `main` pushen. (Die Werte sind nicht geheim – geschützt wird
   über Login und die Regeln aus Schritt 3.)

### Benutzen

Auf jedem Gerät: Start → Zahnrad → **Synchronisierung** → mit E-Mail/Passwort
anmelden. Beim ersten Anmelden werden die Daten des Geräts mit dem Online-Stand
zusammengeführt (nichts geht verloren; die Standard-Links werden nicht doppelt
angelegt).

- **Konflikte:** Wird dieselbe Aufgabe auf zwei Geräten geändert, gewinnt die zuletzt gespeicherte Änderung.
- **Abmelden:** Die Daten bleiben auf dem Gerät, werden aber nicht mehr abgeglichen.
- **Kosten:** Der kostenlose „Spark“-Tarif reicht bei Weitem (50.000 Lesezugriffe/Tag).

## Backup

Ohne Sync liegen die Daten in der Browser-Datenbank (IndexedDB) **nur auf diesem Gerät**.
Löschst du die App vom Home-Bildschirm, sind sie weg. Darum regelmäßig sichern
(mit Sync ist das eine zusätzliche Absicherung):

- **Exportieren:** Start → Zahnrad → „Backup exportieren“ → „In Dateien sichern“
  (z. B. iCloud Drive). Es entsteht eine Datei `uni-app-backup-JJJJ-MM-TT.json`.
- **Importieren:** Start → Zahnrad → „Backup importieren …“ → Datei wählen.
  ⚠️ Ersetzt alle aktuellen Daten in der App – bei aktivem Sync auch auf allen Geräten.

## Links & Einbetten

Jeder Link hat den Schalter **„In der App anzeigen“**. Ist er an, öffnet die
Seite in einem eingebetteten Fenster (iframe), sonst in Safari.
Viele Seiten, vor allem mit Login, verbieten das Einbetten. Eine App kann das
technisch nicht erkennen, die Seite bleibt dann einfach leer. Darum zeigt die
eingebettete Ansicht immer „In Safari öffnen“ und „Immer extern“ an.

## Aufbau des Codes

```
src/
├─ App.tsx              Seitenwahl je nach Adresse (#/aufgaben usw.)
├─ main.tsx             Startpunkt, Service Worker
├─ firebase-config.ts   Zugangsdaten des Firebase-Projekts (für Sync)
├─ db/                  Datenbank (Dexie/IndexedDB), Typen, Standard-Links, Backup
│  └─ repo.ts           EINZIGE Stelle, die Daten ändert (lokal + Sync)
├─ sync/                Firebase-Sync: Login, Hochladen, Empfangen
├─ lib/                 Datum, IDs, Router, Hell/Dunkel
├─ components/          Tab-Leiste, Icons, Eingabefenster
├─ features/
│  ├─ dashboard/        Startseite
│  ├─ tasks/            Aufgaben
│  ├─ links/            Links + eingebettete Ansicht
│  └─ settings/         Einstellungen & Backup
└─ styles/global.css    Farben, Dark Mode, Layout
```

Stack: Vite, React, TypeScript, Dexie, vite-plugin-pwa, Firebase (Firestore + Auth).
