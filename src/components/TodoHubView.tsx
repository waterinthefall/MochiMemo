import React, { useMemo, useState } from 'react';
import { Bell, Check, ChevronRight, Plus, Sparkles } from 'lucide-react';
import type { Memo } from '../types/memo';
import { formatFriendlyDateTime, isReminderOverdue } from '../utils/dateUtils';
import { ConfettiBurst } from './ConfettiBurst';
import { KawaiiMascot } from './icons/KawaiiMascot';
import { KawaiiSticker } from './icons/KawaiiStickers';

interface TodoHubViewProps {
  memos: Memo[];
  onToggleCheckItem: (memoId: string, itemId: string) => void;
  onQuickAddTodo: (text: string) => void;
  onOpenMemo: (memo: Memo) => void;
}

interface FlatTask {
  memo: Memo;
  itemId: string;
  text: string;
  done: boolean;
}

export const TodoHubView: React.FC<TodoHubViewProps> = ({
  memos,
  onToggleCheckItem,
  onQuickAddTodo,
  onOpenMemo,
}) => {
  const [quickText, setQuickText] = useState('');
  const [burstId, setBurstId] = useState<string | null>(null);
  const [showCompleted, setShowCompleted] = useState(true);

  const activeMemos = useMemo(() => memos.filter((m) => !m.deletedAt), [memos]);

  const allTasks = useMemo<FlatTask[]>(() => {
    const list: FlatTask[] = [];
    for (const memo of activeMemos) {
      for (const item of memo.checklist) {
        list.push({
          memo,
          itemId: item.id,
          text: item.text,
          done: item.done,
        });
      }
    }
    return list;
  }, [activeMemos]);

  const pendingTasks = useMemo(
    () => allTasks.filter((t) => !t.done),
    [allTasks]
  );
  const completedTasks = useMemo(
    () => allTasks.filter((t) => t.done),
    [allTasks]
  );

  const reminderMemos = useMemo(
    () =>
      activeMemos
        .filter((m) => Boolean(m.reminderAt))
        .sort(
          (a, b) =>
            new Date(a.reminderAt!).getTime() - new Date(b.reminderAt!).getTime()
        ),
    [activeMemos]
  );

  const progress =
    allTasks.length === 0
      ? 100
      : Math.round((completedTasks.length / allTasks.length) * 100);

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = quickText.trim();
    if (!clean) return;
    onQuickAddTodo(clean);
    setQuickText('');
  };

  const handleCheck = (task: FlatTask) => {
    if (!task.done) {
      setBurstId(task.itemId);
      setTimeout(() => setBurstId(null), 650);
    }
    onToggleCheckItem(task.memo.id, task.itemId);
  };

  return (
    <div className="px-4 pb-28 pt-2">
      {/* Progress Banner */}
      <section
        className="mb-4 rounded-[26px] border-2 p-4"
        style={{
          backgroundColor: 'var(--mm-surface)',
          borderColor: 'var(--mm-border)',
          boxShadow: '0 4px 0 var(--mm-border), 0 8px 18px var(--mm-shadow)',
        }}
      >
        <div className="flex items-center gap-3">
          <KawaiiMascot
            mood={
              allTasks.length > 0 && pendingTasks.length === 0
                ? 'proud'
                : 'happy'
            }
            size={62}
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <h1 className="text-lg font-extrabold text-[var(--mm-ink)]">
                ✅ 今日小目标
              </h1>
              <span className="rounded-full bg-[var(--mm-accent-soft)] px-2.5 py-0.5 text-xs font-extrabold text-[var(--mm-accent-dark)]">
                {progress}%
              </span>
            </div>
            <p className="mt-0.5 text-xs font-semibold text-[var(--mm-ink-muted)]">
              {allTasks.length === 0
                ? '还没有待办，在下面随手添一条吧 ~'
                : pendingTasks.length === 0
                  ? '太棒啦！所有待办全部搞定，奖励自己一颗草莓 🍓'
                  : `已完成 ${completedTasks.length}/${allTasks.length} 项，还差 ${pendingTasks.length} 件小事`}
            </p>
            <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[var(--mm-surface-soft)]">
              <div
                className="h-full rounded-full bg-[var(--mm-accent)] transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Quick Add Todo Input */}
      <form onSubmit={handleQuickAdd} className="mb-4 flex items-center gap-2">
        <input
          type="text"
          value={quickText}
          onChange={(e) => setQuickText(e.target.value)}
          placeholder="快速记一条待办小事，回车添加..."
          className="flex-1 rounded-full border-2 border-[var(--mm-border)] bg-[var(--mm-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--mm-ink)] placeholder:text-[var(--mm-ink-muted)]/65 focus:border-[var(--mm-accent)] focus:outline-none"
        />
        <button
          type="submit"
          aria-label="添加待办"
          className="mochi-btn flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--mm-accent)] text-[var(--mm-accent-text)] shadow-sm"
        >
          <Plus className="h-5 w-5 stroke-[2.8]" />
        </button>
      </form>

      {/* Reminders Section */}
      {reminderMemos.length > 0 && (
        <section className="mb-5">
          <h2 className="mb-2 flex items-center gap-1.5 px-1 text-xs font-extrabold text-[var(--mm-ink-muted)]">
            <Bell className="h-3.5 w-3.5 text-[var(--mm-accent)]" />
            定时提醒日程 ({reminderMemos.length})
          </h2>
          <div className="space-y-2">
            {reminderMemos.map((memo) => {
              const overdue = isReminderOverdue(memo.reminderAt);
              return (
                <button
                  key={memo.id}
                  type="button"
                  onClick={() => onOpenMemo(memo)}
                  className="mochi-card flex w-full items-center gap-3 rounded-2xl border-2 px-3.5 py-2.5 text-left"
                  style={{
                    backgroundColor: 'var(--mm-surface)',
                    borderColor: overdue ? '#FDA4AF' : 'var(--mm-border)',
                  }}
                >
                  <KawaiiSticker id={memo.stickerId} size={26} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-extrabold text-[var(--mm-ink)]">
                      {memo.title || '提醒备忘'}
                    </p>
                    <p
                      className={`text-xs font-bold ${
                        overdue
                          ? 'text-rose-500'
                          : 'text-[var(--mm-accent-dark)]'
                      }`}
                    >
                      {overdue ? '已到时间 · ' : ''}
                      {formatFriendlyDateTime(memo.reminderAt!)}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--mm-ink-muted)]" />
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Pending Tasks */}
      <section className="mb-5">
        <h2 className="mb-2 flex items-center gap-1.5 px-1 text-xs font-extrabold text-[var(--mm-ink-muted)]">
          <Sparkles className="h-3.5 w-3.5 text-[var(--mm-accent)]" />
          待完成 ({pendingTasks.length})
        </h2>

        {pendingTasks.length === 0 ? (
          <div
            className="rounded-2xl border-2 border-dashed px-4 py-6 text-center text-xs font-bold text-[var(--mm-ink-muted)]"
            style={{
              backgroundColor: 'var(--mm-surface)',
              borderColor: 'var(--mm-border)',
            }}
          >
            🎉 暂时没有未完成的待办，享受轻松时刻吧！
          </div>
        ) : (
          <div className="space-y-2">
            {pendingTasks.map((task) => (
              <div
                key={`${task.memo.id}-${task.itemId}`}
                className="flex items-center gap-3 rounded-2xl border-2 px-3.5 py-2.5"
                style={{
                  backgroundColor: 'var(--mm-surface)',
                  borderColor: 'var(--mm-border)',
                }}
              >
                <button
                  type="button"
                  onClick={() => handleCheck(task)}
                  aria-label={`完成待办：${task.text}`}
                  className="mochi-btn relative flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 border-[var(--mm-accent)] bg-transparent"
                >
                  <ConfettiBurst active={burstId === task.itemId} />
                </button>
                <div
                  onClick={() => onOpenMemo(task.memo)}
                  className="min-w-0 flex-1 cursor-pointer"
                >
                  <p className="text-sm font-bold text-[var(--mm-ink)]">
                    {task.text}
                  </p>
                  <p className="truncate text-[11px] font-semibold text-[var(--mm-ink-muted)]">
                    来自：{task.memo.title || '无标题备忘'}
                  </p>
                </div>
                <KawaiiSticker id={task.memo.stickerId} size={22} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Completed Tasks */}
      {completedTasks.length > 0 && (
        <section>
          <button
            type="button"
            onClick={() => setShowCompleted((v) => !v)}
            className="mb-2 flex items-center gap-1.5 px-1 text-xs font-extrabold text-[var(--mm-ink-muted)]"
          >
            <span>🌸 已完成 ({completedTasks.length})</span>
            <span className="text-[10px]">
              {showCompleted ? '收起' : '展开'}
            </span>
          </button>

          {showCompleted && (
            <div className="space-y-2 opacity-80">
              {completedTasks.map((task) => (
                <div
                  key={`${task.memo.id}-${task.itemId}`}
                  className="flex items-center gap-3 rounded-2xl border px-3.5 py-2"
                  style={{
                    backgroundColor: 'var(--mm-surface-soft)',
                    borderColor: 'var(--mm-border)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => handleCheck(task)}
                    aria-label={`取消完成：${task.text}`}
                    className="mochi-btn flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-lg bg-[var(--mm-accent)] text-[var(--mm-accent-text)]"
                  >
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </button>
                  <span
                    onClick={() => onOpenMemo(task.memo)}
                    className="flex-1 cursor-pointer text-xs font-semibold text-[var(--mm-ink-muted)] line-through"
                  >
                    {task.text}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
