const TZ = 'Asia/Dubai';
/** "30 Nov 2026" from an ISO string or YYYY-MM-DD; empty string when missing. */
export function formatDate(v: string | Date | null | undefined): string {
  if (!v) return '';
  const d = typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? new Date(`${v}T12:00:00Z`) : new Date(v);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: TZ }).format(d);
}
/** "Today, 10:12", "Yesterday" or "27 Nov", for admin lists. */
export function relativeDay(v: string | Date): string {
  const d = new Date(v);
  const day = (x: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(x);
  const today = new Date();
  const yesterday = new Date(today.getTime() - 86400000);
  if (day(d) === day(today)) return `Today, ${new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: TZ }).format(d)}`;
  if (day(d) === day(yesterday)) return 'Yesterday';
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: TZ }).format(d);
}

export const initials = (name: string, email: string) => (name.trim() ? name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join('') : email[0] || '?').toUpperCase();
/** Human reference for a lead, derived from its database id (unique by construction). */
export const leadRef = (id: number) => `GS-${String(id).padStart(5, '0')}`;
