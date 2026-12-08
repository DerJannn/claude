import type { ReactNode } from 'react';
import type { Link } from '../../db/types';

// Ein Link öffnet sich je nach Einstellung
//  - eingebettet in der App (eigene Ansicht mit iframe) oder
//  - extern in Safari (target=_blank). In der installierten iPhone-App
//    erscheint die Seite dann in einem Safari-Fenster über der App.
export function LinkAnchor({ link, className, children }: { link: Link; className?: string; children: ReactNode }) {
  if (link.embed) {
    return <a className={className} href={`#/links/ansehen/${link.id}`}>{children}</a>;
  }
  return <a className={className} href={link.url} target="_blank" rel="noopener noreferrer">{children}</a>;
}

/** Kurzform der Adresse für die Anzeige, z. B. "htwk-leipzig.de". */
export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}
