/**
 * Returns today's date in local time as YYYY-MM-DD.
 */
export function getLocalTodayISO(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns a local YYYY-MM-DD date offset by a given number of days.
 */
export function getOffsetDateISO(daysFromNow: number, now: Date = new Date()): string {
  const target = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysFromNow);
  return getLocalTodayISO(target);
}

/**
 * Returns true if an open item has a dueDate strictly earlier than today (local date).
 */
export function isOverdue(
  dueDate: string | null,
  done: boolean,
  now: Date = new Date()
): boolean {
  if (!dueDate || done) return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) return false;
  return dueDate < getLocalTodayISO(now);
}

/**
 * Formats a YYYY-MM-DD date string for concise display (e.g. "Dec 30" or "Today").
 */
export function formatDueDate(dueDate: string | null, now: Date = new Date()): string {
  if (!dueDate || !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) return '';
  const today = getLocalTodayISO(now);
  if (dueDate === today) return 'Due today';

  const [year, month, day] = dueDate.split('-').map(Number);
  const dateObj = new Date(year, month - 1, day);
  const sameYear = year === now.getFullYear();
  return dateObj.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  });
}
