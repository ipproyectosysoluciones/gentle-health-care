import { describe, it, expect } from 'vitest';
import { z } from 'zod';

const CheckinSchema = z.object({
  emotionalState: z.enum(['very_low', 'low', 'neutral', 'good', 'very_good']),
  energyLevel: z.number().int().min(1).max(10),
  stressLevel: z.number().int().min(1).max(10),
  tags: z.array(z.string()).optional(),
  notes: z.string().max(500).optional(),
});

describe('CLI Check-in Command', () => {
  it('validates correct emotional states', () => {
    const valid = CheckinSchema.safeParse({
      emotionalState: 'good',
      energyLevel: 5,
      stressLevel: 5,
    });
    expect(valid.success).toBe(true);
  });

  it('rejects invalid emotional state', () => {
    const invalid = CheckinSchema.safeParse({
      emotionalState: 'happy',
      energyLevel: 5,
      stressLevel: 5,
    });
    expect(invalid.success).toBe(false);
  });

  it('rejects energy level < 1', () => {
    const invalid = CheckinSchema.safeParse({
      emotionalState: 'neutral',
      energyLevel: 0,
      stressLevel: 5,
    });
    expect(invalid.success).toBe(false);
  });

  it('rejects energy level > 10', () => {
    const invalid = CheckinSchema.safeParse({
      emotionalState: 'neutral',
      energyLevel: 11,
      stressLevel: 5,
    });
    expect(invalid.success).toBe(false);
  });

  it('rejects stress level < 1', () => {
    const invalid = CheckinSchema.safeParse({
      emotionalState: 'neutral',
      energyLevel: 5,
      stressLevel: 0,
    });
    expect(invalid.success).toBe(false);
  });

  it('rejects stress level > 10', () => {
    const invalid = CheckinSchema.safeParse({
      emotionalState: 'neutral',
      energyLevel: 5,
      stressLevel: 11,
    });
    expect(invalid.success).toBe(false);
  });

  it('accepts optional tags and notes', () => {
    const valid = CheckinSchema.safeParse({
      emotionalState: 'good',
      energyLevel: 7,
      stressLevel: 3,
      tags: ['work', 'focus'],
      notes: 'Productive morning',
    });
    expect(valid.success).toBe(true);
  });

  it('rejects notes > 500 chars', () => {
    const invalid = CheckinSchema.safeParse({
      emotionalState: 'neutral',
      energyLevel: 5,
      stressLevel: 5,
      notes: 'a'.repeat(501),
    });
    expect(invalid.success).toBe(false);
  });
});