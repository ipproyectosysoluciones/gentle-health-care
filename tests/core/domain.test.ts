import { describe, expect, it } from 'vitest';
import { CheckInCompletedEvent, type CheckInId, type Result, type UserId } from '../../packages/core/src/index';

describe('core domain contracts', () => {
  it('creates a successful result', () => {
    const result: Result<number, string> = { ok: true, value: 1 };
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value).toBe(1);
    }
  });

  it('creates a failed result', () => {
    const result: Result<number, string> = { ok: false, error: 'storage_unavailable' };
    expect(result.ok).toBe(false);
  });

  it('creates a check-in completed event', () => {
    const event: CheckInCompletedEvent = {
      type: 'CheckInCompleted',
      occurredAt: new Date('2026-01-01T00:00:00Z'),
      checkInId: 'check-in-1' as CheckInId,
      userId: 'user-1' as UserId,
      emotionalState: 'ok',
    };
    expect(event.type).toBe('CheckInCompleted');
  });
});
