import { describe, expect, it } from 'vitest';
import {
  buildMonthGrid,
  formatFriendlyDateTime,
  toDateKey,
} from '../utils/dateUtils';
import {
  createBackupPayload,
  memoToMarkdown,
  parseBackupPayload,
} from '../utils/storage';
import { DEFAULT_CATEGORIES, DEFAULT_SETTINGS, createSeedMemos } from '../constants/themes';

describe('dateUtils', () => {
  it('builds a 42-cell calendar grid covering the whole month', () => {
    const cells = buildMonthGrid(2026, 11); // December 2026
    expect(cells).toHaveLength(42);
    const inMonth = cells.filter((c) => c.inCurrentMonth);
    expect(inMonth).toHaveLength(31);
    expect(inMonth[0].day).toBe(1);
    expect(inMonth[30].day).toBe(31);
  });

  it('formats today datetime nicely in Chinese', () => {
    const now = new Date();
    now.setHours(15, 45, 0, 0);
    expect(formatFriendlyDateTime(now.toISOString())).toBe('今天 15:45');
  });

  it('produces stable YYYY-MM-DD date keys', () => {
    const d = new Date(2026, 0, 5);
    expect(toDateKey(d)).toBe('2026-01-05');
  });
});

describe('storage backup & markdown helpers', () => {
  it('round-trips backup payload safely', () => {
    const seed = createSeedMemos();
    const payload = createBackupPayload(seed, DEFAULT_CATEGORIES, DEFAULT_SETTINGS);
    const parsed = parseBackupPayload(JSON.stringify(payload));
    expect(parsed.memos).toHaveLength(seed.length);
    expect(parsed.categories.length).toBe(DEFAULT_CATEGORIES.length);
    expect(parsed.settings.theme).toBe('sakura-hill');
  });

  it('rejects invalid backup JSON gracefully', () => {
    expect(() => parseBackupPayload('{"hello":"world"}')).toThrow();
  });

  it('converts a memo with checklist into clean markdown', () => {
    const [welcome] = createSeedMemos();
    const md = memoToMarkdown(welcome, '日常');
    expect(md).toContain('# 欢迎来到团子大家族备忘录 🌸');
    expect(md).toContain('分类：日常');
    expect(md).toContain('- [x] 点首页右上角按钮听一段专属动漫旋律');
    expect(md).toContain('- [ ] 去「我的」页面试试切换 CLANNAD 与轻音少女主题');
  });
});
