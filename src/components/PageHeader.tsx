import type { ReactNode } from 'react';

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <header className="page-header">
      <div>
        {subtitle && <p className="page-subtitle">{subtitle}</p>}
        <h1>{title}</h1>
      </div>
      {action}
    </header>
  );
}
