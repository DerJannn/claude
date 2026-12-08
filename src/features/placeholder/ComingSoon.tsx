import { PageHeader } from '../../components/PageHeader';

// Platzhalter für Bereiche, die in späteren Schritten gebaut werden.
export function ComingSoon({ title, step, text }: { title: string; step: number; text: string }) {
  return (
    <>
      <PageHeader title={title} />
      <div className="card empty">
        <p><strong>Kommt in Schritt {step}.</strong></p>
        <p className="muted">{text}</p>
      </div>
    </>
  );
}
