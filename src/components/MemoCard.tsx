import React, { useState } from 'react';
import { Bell, Check, Pin, Trash2 } from 'lucide-react';
import { PAPER_STYLES } from '../constants/themes';
import type { FontSizeOption, Memo, MemoCategory } from '../types/memo';
import {
  formatFriendlyDateTime,
  formatShortRelative,
  isReminderOverdue,
} from '../utils/dateUtils';
import { ConfettiBurst } from './ConfettiBurst';
import { WashiTape } from './WashiTape';
import { KawaiiSticker } from './icons/KawaiiStickers';

interface MemoCardProps {
  memo: Memo;
  category?: MemoCategory;
  isDark: boolean;
  showWashiTape: boolean;
  fontSize: FontSizeOption;
  compact?: boolean;
  onOpen: (memo: Memo) => void;
  onTogglePin: (memoId: string) => void;
  onDelete: (memoId: string) => void;
  onToggleCheckItem: (memoId: string, itemId: string) => void;
}

export const MemoCard: React.FC<MemoCardProps> = ({
  memo,
  category,
  isDark,
  showWashiTape,
  fontSize,
  compact = false,
  onOpen,
  onTogglePin,
  onDelete,
  onToggleCheckItem,
}) => {
  const [burstItemId, setBurstItemId] = useState<string | null>(null);
  const paper = PAPER_STYLES[memo.paperColor] ?? PAPER_STYLES.cream;
  const bg = isDark ? paper.darkBg : paper.lightBg;
  const border = isDark ? paper.darkBorder : paper.lightBorder;
  const shadowColor = isDark ? 'rgba(0,0,0,0.28)' : paper.lightShadow;

  const overdue = isReminderOverdue(memo.reminderAt);
  const visibleChecklist = memo.checklist.slice(0, compact ? 3 : 4);
  const doneCount = memo.checklist.filter((c) => c.done).length;
  const patternClass = `paper-pattern-${memo.paperPattern ?? 'plain'}`;
  const fontClass = `memo-font-${fontSize}`;

  const handleCheckTap = (
    e: React.MouseEvent,
    itemId: string,
    currentlyDone: boolean
  ) => {
    e.stopPropagation();
    if (!currentlyDone) {
      setBurstItemId(itemId);
      setTimeout(() => setBurstItemId(null), 650);
    }
    onToggleCheckItem(memo.id, itemId);
  };

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onOpen(memo)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(memo);
        }
      }}
      className={`mochi-card animate-pop-in group relative flex cursor-pointer flex-col rounded-[24px] border-2 p-3.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-[var(--mm-accent)] ${patternClass}`}
      style={{
        backgroundColor: bg,
        borderColor: border,
        boxShadow: `0 4px 0 ${shadowColor}, 0 8px 18px var(--mm-shadow)`,
      }}
      aria-label={`打开备忘录：${memo.title || '无标题备忘'}`}
    >
      {/* Cute Washi Tape on top */}
      {showWashiTape && memo.washiTape !== 'none' && (
        <div className="pointer-events-none absolute -top-2.5 left-1/2 w-[54%] -translate-x-1/2 -rotate-1">
          <WashiTape style={memo.washiTape} />
        </div>
      )}

      {/* Top row: Sticker + Category + Pin */}
      <div className="mb-2 flex items-center justify-between gap-1.5 pt-0.5">
        <div className="flex min-w-0 items-center gap-1.5">
          <span
            className={`flex shrink-0 items-center justify-center rounded-2xl border ${
              compact ? 'h-7 w-7' : 'h-8 w-8'
            }`}
            style={{
              backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.85)',
              borderColor: border,
            }}
          >
            <KawaiiSticker id={memo.stickerId} size={compact ? 20 : 23} />
          </span>
          {category && (
            <span
              className="whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold"
              style={{
                backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.82)',
                color: 'var(--mm-ink-muted)',
              }}
            >
              {category.name}
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onTogglePin(memo.id);
            }}
            aria-label={memo.pinned ? '取消置顶' : '置顶备忘录'}
            title={memo.pinned ? '取消置顶' : '置顶'}
            className={`mochi-btn flex h-6.5 w-6.5 items-center justify-center rounded-full transition-colors ${
              memo.pinned
                ? 'bg-[var(--mm-accent)] text-[var(--mm-accent-text)]'
                : 'bg-black/5 text-[var(--mm-ink-muted)] hover:bg-black/10 dark:bg-white/10'
            }`}
          >
            <Pin className={`h-3 w-3 ${memo.pinned ? 'fill-current' : ''}`} />
          </button>
          {!compact && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(memo.id);
              }}
              aria-label="移入回收站"
              title="移入回收站"
              className="mochi-btn flex h-6.5 w-6.5 items-center justify-center rounded-full bg-black/5 text-[var(--mm-ink-muted)] opacity-80 hover:bg-rose-100 hover:text-rose-500 sm:opacity-75 sm:group-hover:opacity-100"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      {/* Title */}
      {memo.title && (
        <h3 className="mb-1.5 line-clamp-2 text-[15px] font-extrabold leading-snug tracking-tight text-[var(--mm-ink)]">
          {memo.title}
        </h3>
      )}

      {/* Body text preview */}
      {memo.content.trim() && (
        <p
          className={`mb-2 whitespace-pre-line break-words text-[var(--mm-ink)]/85 ${fontClass} ${
            compact ? 'line-clamp-4 text-[13px] leading-relaxed' : 'line-clamp-3'
          }`}
        >
          {memo.content}
        </p>
      )}

      {/* Interactive Mini Checklist */}
      {memo.checklist.length > 0 && (
        <div className="mb-2.5 space-y-1.5">
          {visibleChecklist.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={(e) => handleCheckTap(e, item.id, item.done)}
              className="relative flex w-full items-start gap-2 rounded-xl px-1 py-0.5 text-left transition-colors hover:bg-black/5"
            >
              <span
                className="relative mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-md border-2 transition-all"
                style={{
                  borderColor: item.done ? 'var(--mm-accent)' : 'var(--mm-ink-muted)',
                  backgroundColor: item.done ? 'var(--mm-accent)' : 'transparent',
                }}
              >
                {item.done && (
                  <Check className="h-3 w-3 stroke-[3] text-[var(--mm-accent-text)]" />
                )}
                <ConfettiBurst active={burstItemId === item.id} />
              </span>
              <span
                className={`line-clamp-2 text-[12.5px] leading-snug ${
                  item.done
                    ? 'text-[var(--mm-ink-muted)] line-through opacity-75'
                    : 'text-[var(--mm-ink)]'
                }`}
              >
                {item.text}
              </span>
            </button>
          ))}
          {memo.checklist.length > visibleChecklist.length && (
            <p className="pl-6 text-[11px] font-semibold text-[var(--mm-ink-muted)]">
              还有 {memo.checklist.length - visibleChecklist.length} 项 · 已完成{' '}
              {doneCount}/{memo.checklist.length}
            </p>
          )}
        </div>
      )}

      {/* Doodle or Photo Polaroid Thumbnail */}
      {(memo.doodleDataUrl || memo.imageDataUrl) && (
        <div className="mb-2.5 flex gap-2">
          {memo.doodleDataUrl && (
            <div className="overflow-hidden rounded-2xl border-2 border-white/90 bg-white/95 p-1 shadow-sm">
              <img
                src={memo.doodleDataUrl}
                alt="手绘涂鸦预览"
                className="h-20 w-full rounded-xl object-contain"
              />
            </div>
          )}
          {memo.imageDataUrl && (
            <div className="overflow-hidden rounded-2xl border-2 border-white/90 bg-white/95 p-1 shadow-sm">
              <img
                src={memo.imageDataUrl}
                alt="插图预览"
                className="h-20 w-full rounded-xl object-cover"
              />
            </div>
          )}
        </div>
      )}

      {/* Reminder & Tags */}
      {(memo.reminderAt || memo.tags.length > 0) && (
        <div className="mb-2 flex flex-wrap items-center gap-1.5">
          {memo.reminderAt && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                overdue
                  ? 'bg-rose-500/15 text-rose-500'
                  : 'bg-[var(--mm-accent-soft)] text-[var(--mm-accent-dark)]'
              }`}
            >
              <Bell className="h-3 w-3" />
              {formatFriendlyDateTime(memo.reminderAt)}
            </span>
          )}
          {memo.tags.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
              style={{
                backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.7)',
                color: 'var(--mm-ink-muted)',
              }}
            >
              #{tag}
            </span>
          ))}
          {memo.tags.length > 2 && (
            <span className="text-[11px] font-semibold text-[var(--mm-ink-muted)]">
              +{memo.tags.length - 2}
            </span>
          )}
        </div>
      )}

      {/* Footer Timestamp */}
      <div className="mt-auto flex items-center justify-between pt-1 text-[11px] font-medium text-[var(--mm-ink-muted)]">
        <span>{formatShortRelative(memo.updatedAt)}</span>
        <div className="flex items-center gap-1.5">
          {memo.checklist.length > 0 && (
            <span className="rounded-full bg-black/5 px-2 py-0.5 font-bold">
              {doneCount}/{memo.checklist.length}
            </span>
          )}
          {compact && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(memo.id);
              }}
              aria-label="移入回收站"
              title="移入回收站"
              className="mochi-btn flex h-6 w-6 items-center justify-center rounded-full bg-black/5 text-[var(--mm-ink-muted)] hover:bg-rose-100 hover:text-rose-500"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
