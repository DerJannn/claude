import { IconCalendar, IconGrades, IconHome, IconLink, IconTasks } from './Icons';

// Untere Tab-Leiste wie bei iOS-Apps.
const TABS = [
  { path: '/', label: 'Start', Icon: IconHome },
  { path: '/aufgaben', label: 'Aufgaben', Icon: IconTasks },
  { path: '/stundenplan', label: 'Stundenplan', Icon: IconCalendar },
  { path: '/noten', label: 'Noten', Icon: IconGrades },
  { path: '/links', label: 'Links', Icon: IconLink },
];

export function TabBar({ path }: { path: string }) {
  // "/links/ansehen/..." soll den Links-Tab aktiv zeigen usw.
  const active = (p: string) => (p === '/' ? path === '/' || path === '/einstellungen' : path.startsWith(p));
  return (
    <nav className="tabbar" aria-label="Hauptnavigation">
      {TABS.map(({ path: p, label, Icon }) => (
        <a key={p} href={`#${p}`} className={active(p) ? 'tab active' : 'tab'} aria-current={active(p) ? 'page' : undefined}>
          <Icon />
          <span>{label}</span>
        </a>
      ))}
    </nav>
  );
}
