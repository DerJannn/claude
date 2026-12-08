import { useRoute } from './lib/router';
import { useTheme } from './lib/theme';
import { TabBar } from './components/TabBar';
import { Dashboard } from './features/dashboard/Dashboard';
import { TasksPage } from './features/tasks/TasksPage';
import { LinksPage } from './features/links/LinksPage';
import { LinkViewer } from './features/links/LinkViewer';
import { SettingsPage } from './features/settings/SettingsPage';
import { ComingSoon } from './features/placeholder/ComingSoon';

// Welche Seite zu welcher Adresse (#/...) gehört.
function Page({ path }: { path: string }) {
  if (path === '/aufgaben') return <TasksPage />;
  if (path === '/links') return <LinksPage />;
  if (path === '/einstellungen') return <SettingsPage />;
  if (path === '/stundenplan')
    return <ComingSoon title="Stundenplan" step={2} text="Wochenansicht, manuelle Einträge und Import aus dem HTWK-Seminargruppenplan (ICS)." />;
  if (path === '/noten')
    return <ComingSoon title="Noten" step={3} text="Module mit ECTS und Note, gewichteter Schnitt und Was-wäre-wenn-Rechner." />;
  return <Dashboard />;
}

export default function App() {
  const path = useRoute();
  useTheme(); // Hell/Dunkel anwenden

  // Eingebettete Webseite: volle Höhe, ohne normalen Seitenrand.
  const viewerMatch = path.match(/^\/links\/ansehen\/(.+)$/);

  return (
    <div className="app">
      {viewerMatch ? (
        <LinkViewer id={decodeURIComponent(viewerMatch[1])} />
      ) : (
        <main className="content"><Page path={path} /></main>
      )}
      <TabBar path={path} />
    </div>
  );
}
