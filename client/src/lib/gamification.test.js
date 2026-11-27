import { describe, it, expect } from 'vitest';
import { formatClock, formatToday, weekDateKeysFromDay } from './gamification.js';

describe('gamification date helpers', () => {
  it('builds a Monday-first week from the server local-day string', () => {
    expect(weekDateKeysFromDay('2026-03-12')).toEqual([
      '2026-03-09',
      '2026-03-10',
      '2026-03-11',
      '2026-03-12',
      '2026-03-13',
      '2026-03-14',
      '2026-03-15',
    ]);
  });

  it('crosses year boundaries without using the browser timezone', () => {
    expect(weekDateKeysFromDay('2026-01-01')).toEqual([
      '2025-12-29',
      '2025-12-30',
      '2025-12-31',
      '2026-01-01',
      '2026-01-02',
      '2026-01-03',
      '2026-01-04',
    ]);
  });

  it('formats the dashboard date and clock in the profile timezone', () => {
    expect(formatToday(new Date('2026-03-12T23:30:00Z'), 'Asia/Tokyo')).toBe('Friday, March 13');
    expect(formatClock('2026-03-12T14:30:00Z', 'Asia/Tokyo')).toBe('23:30');
  });
});
