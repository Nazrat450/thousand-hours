import {
  hoursToLevel,
  levelToHours,
  hoursToNextLevel,
  progressToNextLevel,
  expGainedFromSession,
  expPerMinuteAt,
} from './levelUtils';

describe('levelUtils', () => {
  describe('hoursToLevel', () => {
    it('returns 1 for 0 or negative hours', () => {
      expect(hoursToLevel(0)).toBe(1);
      expect(hoursToLevel(-1)).toBe(1);
    });

    it('returns 100 at exactly 1000 hours', () => {
      expect(hoursToLevel(1000)).toBe(100);
    });

    it('caps at 100 for 1000+ hours', () => {
      expect(hoursToLevel(1000.1)).toBe(100);
      expect(hoursToLevel(2000)).toBe(100);
    });

    it('returns increasing levels for increasing hours', () => {
      expect(hoursToLevel(10)).toBeGreaterThanOrEqual(1);
      expect(hoursToLevel(100)).toBeGreaterThan(hoursToLevel(10));
      expect(hoursToLevel(500)).toBeGreaterThan(hoursToLevel(100));
      expect(hoursToLevel(999)).toBeLessThan(100);
    });
  });

  describe('levelToHours', () => {
    it('returns 0 for level 1', () => {
      expect(levelToHours(1)).toBe(0);
    });

    it('returns 1000 for level 100', () => {
      expect(levelToHours(100)).toBe(1000);
    });

    it('round-trips with hoursToLevel for mid levels', () => {
      const levels = [2, 5, 10, 25, 50, 75];
      for (const L of levels) {
        const h = levelToHours(L);
        const back = hoursToLevel(h);
        expect(back).toBe(L);
      }
    });
  });

  describe('hoursToNextLevel', () => {
    it('returns positive hours to level 2 when at 0', () => {
      const toNext = hoursToNextLevel(0);
      expect(toNext).toBeGreaterThan(0);
      expect(toNext).toBeLessThan(1000);
    });

    it('returns small positive when just under 1000', () => {
      const toNext = hoursToNextLevel(999);
      expect(toNext).toBeGreaterThan(0);
      expect(toNext).toBeLessThanOrEqual(1);
    });

    it('returns 0 at or past 1000 hours', () => {
      expect(hoursToNextLevel(1000)).toBe(0);
      expect(hoursToNextLevel(1500)).toBe(0);
    });

    it('returns 0 when already at max level', () => {
      expect(hoursToNextLevel(1000)).toBe(0);
    });
  });

  describe('progressToNextLevel', () => {
    it('returns 0 at 0 hours', () => {
      expect(progressToNextLevel(0)).toBe(0);
    });

    it('returns 0 at level 100', () => {
      expect(progressToNextLevel(1000)).toBe(0);
    });

    it('returns value in [0, 1] for mid hours', () => {
      const p = progressToNextLevel(100);
      expect(p).toBeGreaterThanOrEqual(0);
      expect(p).toBeLessThanOrEqual(1);
    });
  });

  describe('expGainedFromSession', () => {
    it('returns 0 for zero session', () => {
      expect(expGainedFromSession(0, 0)).toBe(0);
      expect(expGainedFromSession(100, 0)).toBe(0);
    });

    it('returns positive EXP for a session', () => {
      const exp = expGainedFromSession(0, 1 / 60);
      expect(exp).toBeGreaterThan(0);
      expect(exp).toBeLessThanOrEqual(100);
    });

    it('session that fills a level gives at most 100 EXP', () => {
      const exp = expGainedFromSession(0, 100);
      expect(exp).toBeLessThanOrEqual(100);
    });
  });

  describe('expPerMinuteAt', () => {
    it('returns 0 at level 100', () => {
      expect(expPerMinuteAt(1000)).toBe(0);
    });

    it('returns positive at low hours', () => {
      const exp = expPerMinuteAt(0);
      expect(exp).toBeGreaterThan(0);
    });

    it('early levels give more EXP per minute than later', () => {
      const atStart = expPerMinuteAt(0);
      const atMid = expPerMinuteAt(500);
      expect(atStart).toBeGreaterThan(atMid);
    });
  });
});
