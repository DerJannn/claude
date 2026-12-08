import type { Link } from './types';

// Vorbelegte Links (beim ersten Start angelegt, danach frei editierbar).
// "embed" ist eine Voreinstellung: Login-Seiten verbieten das Einbetten
// fast immer, darum öffnen sie standardmäßig in Safari.
const raw: Omit<Link, 'id' | 'order'>[] = [
  { title: 'OPAL', url: 'https://bildungsportal.sachsen.de/opal/shiblogin?0', category: 'HTWK', embed: false, favorite: true },
  { title: 'Studienportal', url: 'https://htwk-leipzig.de/studienportal', category: 'HTWK', embed: false, favorite: true },
  { title: 'Seminargruppenplan', url: 'https://www.htwk-leipzig.de/studieren/im-studium/online-services/lehrveranstaltungsplan/seminargruppenplan', category: 'HTWK', embed: true, favorite: true },
  { title: 'Webmail', url: 'https://webmail.htwk-leipzig.de/src/login.php', category: 'HTWK', embed: false, favorite: true },
  { title: 'Bibliothek', url: 'https://katalog.bib.htwk-leipzig.de/discovery/search?vid=49LEIP_HTWK:49LEIPHTWK_VU1', category: 'HTWK', embed: false, favorite: true },
  { title: 'Mensa / Studentenwerk', url: 'https://www.studentenwerk-leipzig.de', category: 'Leben', embed: true, favorite: true },
  { title: 'Im Studium (Infos, Fristen)', url: 'https://www.htwk-leipzig.de/studieren/im-studium', category: 'HTWK', embed: true, favorite: false },
];

export function defaultLinks(makeId: () => string): Link[] {
  return raw.map((l, i) => ({ ...l, id: makeId(), order: i }));
}
