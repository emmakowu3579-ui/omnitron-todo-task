import { describe, expect, it } from 'vitest';
import { formatDueDate, getLocalTodayISO, isOverdue } from '../lib/dateUtils';

describe('dateUtils', () => {
  const fixedNow = new Date(2026, 11, 30, 12, 0, 0); // 2026-12-30

  it('formats local today as YYYY-MM-DD', () => {
    expect(getLocalTodayISO(fixedNow)).toBe('2026-12-30');
  });

  it('marks past due open items as overdue', () => {
    expect(isOverdue('2026-12-29', false, fixedNow)).toBe(true);
    expect(isOverdue('2026-12-30', false, fixedNow)).toBe(false);
    expect(isOverdue('2026-12-31', false, fixedNow)).toBe(false);
  });

  it('never marks completed items as overdue', () => {
    expect(isOverdue('2026-12-20', true, fixedNow)).toBe(false);
    expect(isOverdue(null, false, fixedNow)).toBe(false);
  });

  it('formats today nicely', () => {
    expect(formatDueDate('2026-12-30', fixedNow)).toBe('Due today');
  });
});
