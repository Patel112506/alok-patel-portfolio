const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2026-10" -> "Oct 2026", "2026" -> "2026", "present" -> "Present". */
export function formatYm(value?: string): string {
  if (!value) return '';
  if (value === 'present') return 'Present';
  const [y, m] = value.split('-');
  return m ? `${MONTHS[Number(m) - 1]} ${y}` : y;
}

/** Date range for a card, or a clear placeholder when dates aren't confirmed. */
export function formatRange(start?: string, end?: string): string {
  if (!start && !end) return 'Dates coming soon';
  if (start && !end) return formatYm(start);
  if (!start) return formatYm(end);
  return `${formatYm(start)} – ${formatYm(end)}`;
}

/** Sortable number for "YYYY[-MM]" / "present" (present sorts first). */
export function ymValue(value?: string): number {
  if (!value) return 0;
  if (value === 'present') return 999999;
  const [y, m] = value.split('-');
  return Number(y) * 100 + Number(m ?? 0);
}

/** Newest first, then manual order. */
export function byRecency<T extends { data: { start?: string; end?: string; order: number } }>(a: T, b: T) {
  return ymValue(b.data.end ?? b.data.start) - ymValue(a.data.end ?? a.data.start) || a.data.order - b.data.order;
}

export const byOrder = <T extends { data: { order: number } }>(a: T, b: T) => a.data.order - b.data.order;

/** Live-site filter: drafts never ship. */
export const isPublished = (entry: { data: { draft: boolean } }) => !entry.data.draft;
