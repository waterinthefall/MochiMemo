import React, { useState } from 'react';
import {
  Brush,
  CalendarHeart,
  CheckSquare,
  NotebookPen,
  Plus,
  Settings2,
  Sparkles,
  X,
} from 'lucide-react';
import type { ActiveTab } from '../types/memo';

interface BottomNavProps {
  activeTab: ActiveTab;
  pendingTodoCount: number;
  onSelectTab: (tab: ActiveTab) => void;
  onQuickCreate: (mode: 'note' | 'checklist' | 'doodle') => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  pendingTodoCount,
  onSelectTab,
  onQuickCreate,
}) => {
  const [speedDialOpen, setSpeedDialOpen] = useState(false);

  const handleAction = (mode: 'note' | 'checklist' | 'doodle') => {
    setSpeedDialOpen(false);
    onQuickCreate(mode);
  };

  return (
    <>
      {/* Quick Speed-Dial Overlay */}
      {speedDialOpen && (
        <div
          className="absolute inset-0 z-20 bg-black/20 backdrop-blur-[1.5px]"
          onClick={() => setSpeedDialOpen(false)}
        >
          <div
            className="animate-pop-in absolute bottom-24 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-full border-2 px-4 py-2.5 shadow-xl"
            style={{
              backgroundColor: 'var(--mm-surface)',
              borderColor: 'var(--mm-border)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => handleAction('note')}
              className="mochi-btn flex flex-col items-center gap-1 rounded-2xl px-3 py-1.5 text-[11px] font-extrabold text-[var(--mm-ink)] hover:bg-[var(--mm-accent-soft)]"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FFE8EF] text-[#E55A7C]">
                <Sparkles className="h-5 w-5" />
              </span>
              写便签
            </button>

            <button
              type="button"
              onClick={() => handleAction('checklist')}
              className="mochi-btn flex flex-col items-center gap-1 rounded-2xl px-3 py-1.5 text-[11px] font-extrabold text-[var(--mm-ink)] hover:bg-[var(--mm-accent-soft)]"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FFF4CC] text-[#C98A1A]">
                <CheckSquare className="h-5 w-5" />
              </span>
              记待办
            </button>

            <button
              type="button"
              onClick={() => handleAction('doodle')}
              className="mochi-btn flex flex-col items-center gap-1 rounded-2xl px-3 py-1.5 text-[11px] font-extrabold text-[var(--mm-ink)] hover:bg-[var(--mm-accent-soft)]"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#E3F9EE] text-[#3F945B]">
                <Brush className="h-5 w-5" />
              </span>
              画涂鸦
            </button>
          </div>
        </div>
      )}

      {/* Floating Pill Bottom Navigation Dock */}
      <nav
        aria-label="底部主导航"
        className="safe-bottom pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-center px-4 pt-2"
      >
        <div
          className="pointer-events-auto flex w-full max-w-[388px] items-center justify-around rounded-[28px] border-2 px-2 py-1.5 backdrop-blur-md"
          style={{
            backgroundColor: 'var(--mm-nav-bg)',
            borderColor: 'var(--mm-border)',
            boxShadow: '0 8px 24px var(--mm-shadow)',
          }}
        >
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className={`mochi-btn flex min-w-[58px] flex-col items-center gap-0.5 rounded-2xl px-2.5 py-1.5 text-[11px] font-extrabold transition-colors ${
              activeTab === 'home'
                ? 'bg-[var(--mm-accent-soft)] text-[var(--mm-accent-dark)]'
                : 'text-[var(--mm-ink-muted)]'
            }`}
          >
            <NotebookPen className="h-5 w-5" />
            备忘
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('calendar')}
            className={`mochi-btn flex min-w-[58px] flex-col items-center gap-0.5 rounded-2xl px-2.5 py-1.5 text-[11px] font-extrabold transition-colors ${
              activeTab === 'calendar'
                ? 'bg-[var(--mm-accent-soft)] text-[var(--mm-accent-dark)]'
                : 'text-[var(--mm-ink-muted)]'
            }`}
          >
            <CalendarHeart className="h-5 w-5" />
            日历
          </button>

          {/* Center Cute Squishy FAB */}
          <button
            type="button"
            onClick={() => handleAction('note')}
            onContextMenu={(e) => {
              e.preventDefault();
              setSpeedDialOpen((o) => !o);
            }}
            aria-label="新建备忘录"
            className="mochi-btn relative -mt-6 flex h-14 w-14 items-center justify-center rounded-[22px] border-4 border-[var(--mm-surface)] bg-[var(--mm-accent)] text-[var(--mm-accent-text)] shadow-lg"
            style={{
              boxShadow:
                '0 5px 0 var(--mm-accent-dark), 0 10px 20px var(--mm-shadow)',
            }}
          >
            {speedDialOpen ? (
              <X className="h-7 w-7 stroke-[2.8]" />
            ) : (
              <Plus className="h-7 w-7 stroke-[3]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('todo')}
            className={`mochi-btn relative flex min-w-[58px] flex-col items-center gap-0.5 rounded-2xl px-2.5 py-1.5 text-[11px] font-extrabold transition-colors ${
              activeTab === 'todo'
                ? 'bg-[var(--mm-accent-soft)] text-[var(--mm-accent-dark)]'
                : 'text-[var(--mm-ink-muted)]'
            }`}
          >
            <CheckSquare className="h-5 w-5" />
            待办
            {pendingTodoCount > 0 && (
              <span className="absolute right-2 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[var(--mm-accent)] px-1 text-[9.5px] font-extrabold text-[var(--mm-accent-text)]">
                {pendingTodoCount > 99 ? '99+' : pendingTodoCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('settings')}
            className={`mochi-btn flex min-w-[58px] flex-col items-center gap-0.5 rounded-2xl px-2.5 py-1.5 text-[11px] font-extrabold transition-colors ${
              activeTab === 'settings'
                ? 'bg-[var(--mm-accent-soft)] text-[var(--mm-accent-dark)]'
                : 'text-[var(--mm-ink-muted)]'
            }`}
          >
            <Settings2 className="h-5 w-5" />
            我的
          </button>
        </div>

        {/* Tiny Speed-Dial Trigger Pill right beside FAB on hover / tap */}
        <button
          type="button"
          onClick={() => setSpeedDialOpen((o) => !o)}
          aria-label="更多新建方式"
          title="快速新建（便签 / 待办 / 涂鸦）"
          className="pointer-events-auto absolute -top-2.5 left-1/2 ml-7 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[var(--mm-surface)] bg-[#FFE07D] text-[#5C433B] shadow-xs"
        >
          <Sparkles className="h-3 w-3" />
        </button>
      </nav>
    </>
  );
};
