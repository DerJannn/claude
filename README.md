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

## Backup

Die Daten liegen in der Browser-Datenbank (IndexedDB) **nur auf diesem Gerät**.
Löschst du die App vom Home-Bildschirm, sind sie weg. Darum regelmäßig sichern:

- **Exportieren:** Start → Zahnrad → „Backup exportieren“ → „In Dateien sichern“
  (z. B. iCloud Drive). Es entsteht eine Datei `uni-app-backup-JJJJ-MM-TT.json`.
- **Importieren:** Start → Zahnrad → „Backup importieren …“ → Datei wählen.
  ⚠️ Ersetzt alle aktuellen Daten in der App.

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
├─ db/                  Datenbank (Dexie/IndexedDB), Typen, Standard-Links, Backup
├─ lib/                 Datum, IDs, Router, Hell/Dunkel
├─ components/          Tab-Leiste, Icons, Eingabefenster
├─ features/
│  ├─ dashboard/        Startseite
│  ├─ tasks/            Aufgaben
│  ├─ links/            Links + eingebettete Ansicht
│  └─ settings/         Einstellungen & Backup
└─ styles/global.css    Farben, Dark Mode, Layout
```

Stack: Vite, React, TypeScript, Dexie, vite-plugin-pwa.
