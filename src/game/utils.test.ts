import { describe, expect, it } from 'vitest';
import { createShuffledBoard, formatPenaltySeconds, formatTime } from './utils';

describe('game utils', () => {
  it('creates a complete shuffled board for each supported grid size', () => {
    for (const size of [3, 4, 5] as const) {
      const board = createShuffledBoard(size);
      expect(board).toHaveLength(size * size);
      const sorted = [...board].sort((a, b) => a - b);
      expect(sorted).toEqual(Array.from({ length: size * size }, (_, i) => i + 1));
    }
  });

  it('formats elapsed milliseconds with zero padding and 3 decimal places', () => {
    expect(formatTime(0)).toBe('00.000');
    expect(formatTime(4285)).toBe('04.285');
    expect(formatTime(12345.6)).toBe('12.346');
    expect(formatTime(102500)).toBe('102.500');
    expect(formatTime(-100)).toBe('00.000');
  });

  it('formats penalty milliseconds to 2 decimal places', () => {
    expect(formatPenaltySeconds(500)).toBe('0.50');
    expect(formatPenaltySeconds(1500)).toBe('1.50');
  });
});
