// Eindeutige IDs erzeugen. crypto.randomUUID gibt es auf dem iPhone nur
// über HTTPS – beim Testen über die lokale IP (http) nutzen wir den Fallback.
export function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto && window.isSecureContext) {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}
