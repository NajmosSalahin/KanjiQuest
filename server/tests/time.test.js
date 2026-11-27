import { describe, it, expect } from 'vitest';
import { nextLocalMidnight } from '../src/services/time.js';

/**
 * Quest resets must follow the user's local midnight, including across DST.
 * These fixtures avoid depending on the machine's own timezone.
 */
describe('nextLocalMidnight', () => {
  it('returns the next UTC midnight for UTC', () => {
    const next = nextLocalMidnight(new Date('2026-03-12T10:00:00Z'), 'UTC');
    expect(next.toISOString()).toBe('2026-03-13T00:00:00.000Z');
  });

  it('uses the local date, not the UTC date, near the day boundary', () => {
    // 23:30 on March 12 in Tokyo is already March 12 locally.
    const next = nextLocalMidnight(new Date('2026-03-12T14:30:00Z'), 'Asia/Tokyo');
    expect(next.toISOString()).toBe('2026-03-12T15:00:00.000Z');

    // 21:00 on March 11 in New York is already March 12 in UTC.
    const western = nextLocalMidnight(new Date('2026-03-12T02:00:00Z'), 'America/New_York');
    expect(western.toISOString()).toBe('2026-03-12T04:00:00.000Z');
  });

  it('skips the 23-hour spring-forward day correctly (US eastern)', () => {
    const next = nextLocalMidnight(new Date('2026-03-08T12:00:00Z'), 'America/New_York');
    expect(next.toISOString()).toBe('2026-03-09T04:00:00.000Z');
  });

  it('handles the 25-hour fall-back day correctly (US eastern)', () => {
    const before = nextLocalMidnight(new Date('2026-10-31T12:00:00Z'), 'America/New_York');
    expect(before.toISOString()).toBe('2026-11-01T04:00:00.000Z');

    const after = nextLocalMidnight(new Date('2026-11-01T12:00:00Z'), 'America/New_York');
    expect(after.toISOString()).toBe('2026-11-02T05:00:00.000Z');
  });

  it('handles southern-hemisphere DST changes', () => {
    const next = nextLocalMidnight(new Date('2026-10-03T12:00:00Z'), 'Australia/Sydney');
    expect(next.toISOString()).toBe('2026-10-03T14:00:00.000Z');
  });
});
