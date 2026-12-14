import React, { useMemo, useState } from 'react';
import { Bell, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import type { FontSizeOption, Memo, MemoCategory } from '../types/memo';
import { buildMonthGrid, toDateKey } from '../utils/dateUtils';
import { MemoCard } from './MemoCard';
import { KawaiiMascot } from './icons/KawaiiMascot';

interface CalendarViewProps {
  memos: Memo[];
  categories: MemoCategory[];
  isDark: boolean;
  showWashiTape: boolean;
  fontSize: FontSizeOption;
  onOpenMemo: (memo: Memo) => void;
  onCreateMemoForDate: (dateKey: string) => void;
  onTogglePin: (memoId: string) => void;
  onDeleteMemo: (memoId: string) => void;
  onToggleCheckItem: (memoId: string, itemId: string) => void;
}

const WEEK_HEADERS = ['日', '一', '二', '三', '四', '五', '六'];

export const CalendarView: React.FC<CalendarViewProps> = ({
  memos,
  categories,
  isDark,
  showWashiTape,
  fontSize,
  onOpenMemo,
  onCreateMemoForDate,
  onTogglePin,
  onDeleteMemo,
  onToggleCheckItem,
}) => {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState(toDateKey(today));

  const activeMemos = useMemo(() => memos.filter((m) => !m.deletedAt), [memos]);

  const categoryMap = useMemo(() => {
    const map = new Map<string, MemoCategory>();
    categories.forEach((c) => map.set(c.id, c));
    return map;
  }, [categories]);

  // Map dateKey -> memos created/updated or reminded on that day
  const memosByDate = useMemo(() => {
    const map = new Map<string, { memos: Memo[]; hasReminder: boolean }>();
    const addEntry = (key: string, memo: Memo, isReminder: boolean) => {
      const existing = map.get(key) ?? { memos: [], hasReminder: false };
      if (!existing.memos.some((m) => m.id === memo.id)) {
        existing.memos.push(memo);
      }
      if (isReminder) existing.hasReminder = true;
      map.set(key, existing);
    };

    for (const memo of activeMemos) {
      addEntry(toDateKey(memo.createdAt), memo, false);
      if (memo.reminderAt) {
        addEntry(toDateKey(memo.reminderAt), memo, true);
      }
    }
    return map;
  }, [activeMemos]);

  const cells = useMemo(
    () => buildMonthGrid(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const selectedEntry = memosByDate.get(selectedDateKey);
  const selectedMemos = selectedEntry?.memos ?? [];

  const monthMemoCount = useMemo(() => {
    const prefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
    const ids = new Set<string>();
    for (const [key, entry] of memosByDate.entries()) {
      if (key.startsWith(prefix)) {
        entry.memos.forEach((m) => ids.add(m.id));
      }
    }
    return ids.size;
  }, [memosByDate, viewYear, viewMonth]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedDateKey(toDateKey(now));
  };

  const formattedSelected = useMemo(() => {
    const [, m, d] = selectedDateKey.split('-');
    return `${Number(m)}月${Number(d)}日`;
  }, [selectedDateKey]);

  return (
    <div className="px-4 pb-28 pt-2">
      {/* Header */}
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-[var(--mm-ink)]">
            📅 日历手账
          </h1>
          <p className="text-xs font-semibold text-[var(--mm-ink-muted)]">
            本月共记录 {monthMemoCount} 条温暖备忘
          </p>
        </div>
        <button
          type="button"
          onClick={goToday}
          className="mochi-btn rounded-full border-2 border-[var(--mm-border)] bg-[var(--mm-surface)] px-3.5 py-1.5 text-xs font-extrabold text-[var(--mm-accent-dark)]"
        >
          回到今天
        </button>
      </div>

      {/* Calendar Card */}
      <section
        className="mb-4 rounded-[26px] border-2 p-3.5"
        style={{
          backgroundColor: 'var(--mm-surface)',
          borderColor: 'var(--mm-border)',
          boxShadow: '0 4px 0 var(--mm-border), 0 8px 18px var(--mm-shadow)',
        }}
      >
        <div className="mb-3 flex items-center justify-between px-1">
          <button
            type="button"
            onClick={goPrevMonth}
            aria-label="上个月"
            className="mochi-btn flex h-8 w-8 items-center justify-center rounded-full bg-[var(--mm-surface-soft)] text-[var(--mm-ink)]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-sm font-extrabold text-[var(--mm-ink)]">
            {viewYear} 年 {viewMonth + 1} 月
          </span>
          <button
            type="button"
            onClick={goNextMonth}
            aria-label="下个月"
            className="mochi-btn flex h-8 w-8 items-center justify-center rounded-full bg-[var(--mm-surface-soft)] text-[var(--mm-ink)]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Weekdays */}
        <div className="mb-1.5 grid grid-cols-7 text-center">
          {WEEK_HEADERS.map((w, idx) => (
            <span
              key={w}
              className={`text-[11px] font-extrabold ${
                idx === 0 || idx === 6
                  ? 'text-[var(--mm-accent-dark)]'
                  : 'text-[var(--mm-ink-muted)]'
              }`}
            >
              {w}
            </span>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 gap-y-1">
          {cells.map((cell) => {
            const entry = memosByDate.get(cell.dateKey);
            const selected = cell.dateKey === selectedDateKey;
            return (
              <button
                key={cell.dateKey}
                type="button"
                onClick={() => setSelectedDateKey(cell.dateKey)}
                className={`mochi-btn relative mx-auto flex h-10 w-10 flex-col items-center justify-center rounded-2xl text-xs font-extrabold transition-all ${
                  selected
                    ? 'bg-[var(--mm-accent)] text-[var(--mm-accent-text)] shadow-xs'
                    : cell.isToday
                      ? 'border-2 border-[var(--mm-accent)] bg-[var(--mm-accent-soft)] text-[var(--mm-accent-dark)]'
                      : cell.inCurrentMonth
                        ? 'text-[var(--mm-ink)] hover:bg-[var(--mm-surface-soft)]'
                        : 'text-[var(--mm-ink-muted)]/35'
                }`}
              >
                <span>{cell.day}</span>
                {entry && entry.memos.length > 0 && (
                  <span className="mt-0.5 flex items-center gap-0.5">
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{
                        backgroundColor: selected
                          ? 'var(--mm-accent-text)'
                          : entry.hasReminder
                            ? '#FF7A9A'
                            : '#63B678',
                      }}
                    />
                    {entry.memos.length > 1 && (
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{
                          backgroundColor: selected
                            ? 'var(--mm-accent-text)'
                            : '#FFB85C',
                        }}
                      />
                    )}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-2.5 flex items-center justify-end gap-3 border-t border-[var(--mm-border)] pt-2 text-[10.5px] font-bold text-[var(--mm-ink-muted)]">
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#63B678]" />
            有手账记录
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#FF7A9A]" />
            含定时提醒
          </span>
        </div>
      </section>

      {/* Selected Day Header */}
      <div className="mb-3 flex items-center justify-between px-1">
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-extrabold text-[var(--mm-ink)]">
            {formattedSelected} 的手账
          </span>
          <span className="rounded-full bg-[var(--mm-accent-soft)] px-2 py-0.5 text-[11px] font-extrabold text-[var(--mm-accent-dark)]">
            {selectedMemos.length} 条
          </span>
        </div>
        <button
          type="button"
          onClick={() => onCreateMemoForDate(selectedDateKey)}
          className="mochi-btn flex items-center gap-1 rounded-full bg-[var(--mm-accent)] px-3 py-1.5 text-xs font-extrabold text-[var(--mm-accent-text)]"
        >
          <Plus className="h-3.5 w-3.5" />
          给这天记一笔
        </button>
      </div>

      {/* Selected Day Memos */}
      {selectedMemos.length === 0 ? (
        <div
          className="flex flex-col items-center rounded-[26px] border-2 border-dashed px-5 py-7 text-center"
          style={{
            backgroundColor: 'var(--mm-surface)',
            borderColor: 'var(--mm-border)',
          }}
        >
          <KawaiiMascot mood="sleepy" size={72} />
          <p className="mt-2 text-xs font-bold text-[var(--mm-ink-muted)]">
            {formattedSelected} 还没有备忘录或日程哦
          </p>
          <button
            type="button"
            onClick={() => onCreateMemoForDate(selectedDateKey)}
            className="mochi-btn mt-3 inline-flex items-center gap-1 rounded-full bg-[var(--mm-accent-soft)] px-4 py-1.5 text-xs font-extrabold text-[var(--mm-accent-dark)]"
          >
            <Bell className="h-3.5 w-3.5" />
            添加 {formattedSelected} 的提醒备忘
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {selectedMemos.map((memo) => (
            <MemoCard
              key={memo.id}
              memo={memo}
              category={categoryMap.get(memo.categoryId)}
              isDark={isDark}
              showWashiTape={showWashiTape}
              fontSize={fontSize}
              onOpen={onOpenMemo}
              onTogglePin={onTogglePin}
              onDelete={onDeleteMemo}
              onToggleCheckItem={onToggleCheckItem}
            />
          ))}
        </div>
      )}
    </div>
  );
};
