import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Brush,
  Check,
  CheckSquare,
  Copy,
  Image as ImageIcon,
  Palette,
  Pin,
  Plus,
  Share2,
  Sparkles,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import {
  PAPER_PATTERNS,
  PAPER_STYLES,
  STICKER_LIST_BY_WORLD,
  WASHI_TAPES,
} from '../constants/themes';
import { useAnimeWorld } from '../context/AnimeWorldContext';
import type {
  ChecklistItem,
  FontSizeOption,
  Memo,
  MemoCategory,
  PaperColor,
  PaperPattern,
  StickerId,
  WashiTapeStyle,
} from '../types/memo';
import {
  formatFriendlyDateTime,
  toLocalInputDateTime,
} from '../utils/dateUtils';
import { generateId, memoToMarkdown } from '../utils/storage';
import { DoodlePad } from './DoodlePad';
import { WashiTape } from './WashiTape';
import { KawaiiSticker } from './icons/KawaiiStickers';

interface MemoEditorSheetProps {
  memo: Memo;
  isNew: boolean;
  openDoodleOnMount?: boolean;
  categories: MemoCategory[];
  isDark: boolean;
  fontSize: FontSizeOption;
  onSave: (updated: Memo, silent?: boolean) => void;
  onDelete: (memoId: string) => void;
  onClose: () => void;
  onShowToast: (msg: string) => void;
}

type EditorPanel = 'none' | 'stationery' | 'sticker' | 'reminder';

async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 900;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height / width) * maxDim);
            width = maxDim;
          } else {
            width = Math.round((width / height) * maxDim);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => reject(new Error('图片读取失败'));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsDataURL(file);
  });
}

export const MemoEditorSheet: React.FC<MemoEditorSheetProps> = ({
  memo,
  isNew,
  openDoodleOnMount = false,
  categories,
  isDark,
  fontSize,
  onSave,
  onDelete,
  onClose,
  onShowToast,
}) => {
  const [draft, setDraft] = useState<Memo>(memo);
  const [activePanel, setActivePanel] = useState<EditorPanel>('none');
  const [showDoodle, setShowDoodle] = useState(openDoodleOnMount);
  const [newCheckText, setNewCheckText] = useState('');
  const [showChecklistInput, setShowChecklistInput] = useState(
    memo.checklist.length > 0
  );
  const [newTagText, setNewTagText] = useState('');
  const [showTagInput, setShowTagInput] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dirtyRef = useRef(false);
  const activeWorld = useAnimeWorld();
  const worldStickers = STICKER_LIST_BY_WORLD[activeWorld];

  const paper = PAPER_STYLES[draft.paperColor] ?? PAPER_STYLES.cream;
  const bg = isDark ? paper.darkBg : paper.lightBg;
  const border = isDark ? paper.darkBorder : paper.lightBorder;

  const updateDraft = (patch: Partial<Memo>) => {
    dirtyRef.current = true;
    setDraft((prev) => ({
      ...prev,
      ...patch,
      updatedAt: new Date().toISOString(),
    }));
  };

  // Debounced auto-save for existing memos
  useEffect(() => {
    if (!dirtyRef.current) return;
    const hasMeaningfulContent =
      draft.title.trim().length > 0 ||
      draft.content.trim().length > 0 ||
      draft.checklist.length > 0 ||
      Boolean(draft.doodleDataUrl) ||
      Boolean(draft.imageDataUrl);
    if (!hasMeaningfulContent) return;

    const timer = window.setTimeout(() => {
      onSave(draft, true);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [draft, onSave]);

  const handleSaveAndClose = () => {
    const trimmedTitle = draft.title.trim();
    const trimmedContent = draft.content.trim();
    const hasAnything =
      trimmedTitle.length > 0 ||
      trimmedContent.length > 0 ||
      draft.checklist.length > 0 ||
      Boolean(draft.doodleDataUrl) ||
      Boolean(draft.imageDataUrl);

    if (!hasAnything) {
      if (isNew) {
        onClose();
        return;
      }
    }
    onSave(
      {
        ...draft,
        title: trimmedTitle,
        updatedAt: new Date().toISOString(),
      },
      false
    );
    onClose();
  };

  const handleAddChecklistItem = () => {
    const text = newCheckText.trim();
    if (!text) return;
    const item: ChecklistItem = {
      id: generateId('chk'),
      text,
      done: false,
    };
    updateDraft({ checklist: [...draft.checklist, item] });
    setNewCheckText('');
  };

  const handleToggleChecklistItem = (id: string) => {
    updateDraft({
      checklist: draft.checklist.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item
      ),
    });
  };

  const handleEditChecklistItem = (id: string, text: string) => {
    updateDraft({
      checklist: draft.checklist.map((item) =>
        item.id === id ? { ...item, text } : item
      ),
    });
  };

  const handleRemoveChecklistItem = (id: string) => {
    updateDraft({
      checklist: draft.checklist.filter((item) => item.id !== id),
    });
  };

  const handleAddTag = () => {
    const tag = newTagText.trim().replace(/^#/, '');
    if (!tag) {
      setShowTagInput(false);
      return;
    }
    if (!draft.tags.includes(tag)) {
      updateDraft({ tags: [...draft.tags, tag] });
    }
    setNewTagText('');
    setShowTagInput(false);
  };

  const handleRemoveTag = (tag: string) => {
    updateDraft({ tags: draft.tags.filter((t) => t !== tag) });
  };

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      updateDraft({ imageDataUrl: dataUrl });
      onShowToast('插图已贴进手账本啦 📸');
    } catch {
      onShowToast('图片加载失败，换一张试试吧');
    }
    e.target.value = '';
  };

  const handleSetQuickReminder = (preset: '1h' | 'tonight' | 'tomorrow' | 'clear') => {
    if (preset === 'clear') {
      updateDraft({ reminderAt: undefined, reminderNotified: false });
      onShowToast('已取消提醒');
      return;
    }
    const target = new Date();
    if (preset === '1h') {
      target.setHours(target.getHours() + 1);
    } else if (preset === 'tonight') {
      target.setHours(20, 0, 0, 0);
      if (target.getTime() <= Date.now()) {
        target.setDate(target.getDate() + 1);
      }
    } else if (preset === 'tomorrow') {
      target.setDate(target.getDate() + 1);
      target.setHours(9, 0, 0, 0);
    }
    updateDraft({ reminderAt: target.toISOString(), reminderNotified: false });
    onShowToast(`提醒已设在 ${formatFriendlyDateTime(target.toISOString())} ⏰`);
  };

  const handleCopyMarkdown = async () => {
    const catName = categories.find((c) => c.id === draft.categoryId)?.name;
    const md = memoToMarkdown(draft, catName);
    try {
      if (navigator.share) {
        await navigator.share({
          title: draft.title || '团子备忘录',
          text: md,
        });
        return;
      }
      await navigator.clipboard.writeText(md);
      onShowToast('已复制 Markdown 文本，可以分享给朋友啦 ✨');
    } catch {
      onShowToast('已准备好分享内容');
    }
  };

  const charCount =
    draft.title.length +
    draft.content.length +
    draft.checklist.reduce((sum, item) => sum + item.text.length, 0);

  const doneCount = draft.checklist.filter((c) => c.done).length;

  return (
    <div
      className="animate-sheet-up absolute inset-0 z-40 flex flex-col overflow-hidden"
      style={{ backgroundColor: bg }}
      role="dialog"
      aria-modal="true"
      aria-label={isNew ? '新建备忘录' : '编辑备忘录'}
    >
      {/* Top Action Header */}
      <header
        className="safe-top flex shrink-0 items-center justify-between border-b px-3.5 pb-2.5"
        style={{
          borderColor: border,
          backgroundColor: isDark ? 'rgba(35,30,45,0.85)' : 'rgba(255,255,255,0.72)',
          backdropFilter: 'blur(10px)',
        }}
      >
        <button
          type="button"
          onClick={handleSaveAndClose}
          aria-label="返回并保存"
          className="mochi-btn flex h-9 w-9 items-center justify-center rounded-full bg-black/5 text-[var(--mm-ink)]"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => updateDraft({ pinned: !draft.pinned })}
            aria-label={draft.pinned ? '取消置顶' : '置顶'}
            className={`mochi-btn flex h-9 w-9 items-center justify-center rounded-full ${
              draft.pinned
                ? 'bg-[var(--mm-accent)] text-[var(--mm-accent-text)]'
                : 'bg-black/5 text-[var(--mm-ink)]'
            }`}
          >
            <Pin className={`h-4 w-4 ${draft.pinned ? 'fill-current' : ''}`} />
          </button>

          <button
            type="button"
            onClick={handleCopyMarkdown}
            aria-label="分享或复制备忘录"
            title="分享 / 复制为 Markdown"
            className="mochi-btn flex h-9 w-9 items-center justify-center rounded-full bg-black/5 text-[var(--mm-ink)]"
          >
            {'share' in navigator ? (
              <Share2 className="h-4 w-4" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </button>

          {!isNew && (
            <button
              type="button"
              onClick={() => {
                onDelete(draft.id);
                onClose();
              }}
              aria-label="删除备忘录"
              className="mochi-btn flex h-9 w-9 items-center justify-center rounded-full bg-rose-500/10 text-rose-500"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={handleSaveAndClose}
            className="mochi-btn ml-1 flex items-center gap-1 rounded-full bg-[var(--mm-accent)] px-4 py-2 text-xs font-extrabold text-[var(--mm-accent-text)] shadow-sm"
          >
            <Check className="h-3.5 w-3.5 stroke-[2.8]" />
            保存
          </button>
        </div>
      </header>

      {/* Main Editable Stationery Paper */}
      <div
        className={`soft-scroll relative flex-1 overflow-y-auto px-4 pb-6 pt-4 paper-pattern-${draft.paperPattern}`}
      >
        {/* Top Washi Tape decoration */}
        {draft.washiTape !== 'none' && (
          <div className="mx-auto mb-3 w-36 -rotate-1">
            <WashiTape style={draft.washiTape} />
          </div>
        )}

        {/* Sticker + Category Row */}
        <div className="mb-3 flex items-center gap-2.5">
          <button
            type="button"
            onClick={() =>
              setActivePanel((p) => (p === 'sticker' ? 'none' : 'sticker'))
            }
            className="mochi-btn relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 shadow-xs"
            style={{
              backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : '#FFFFFF',
              borderColor: border,
            }}
            aria-label="更换贴纸图标"
            title="点我换贴纸"
          >
            <KawaiiSticker id={draft.stickerId} size={34} />
            <span className="absolute -bottom-1 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[var(--mm-accent)] text-[var(--mm-accent-text)]">
              <Sparkles className="h-2.5 w-2.5" />
            </span>
          </button>

          <div className="no-scrollbar flex flex-1 items-center gap-1.5 overflow-x-auto py-1">
            {categories.map((cat) => {
              const selected = draft.categoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => updateDraft({ categoryId: cat.id })}
                  className={`mochi-btn shrink-0 rounded-full px-3 py-1 text-xs font-bold transition-all ${
                    selected
                      ? 'bg-[var(--mm-accent)] text-[var(--mm-accent-text)] shadow-xs'
                      : 'bg-black/5 text-[var(--mm-ink-muted)]'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Reminder pill if set */}
        {draft.reminderAt && (
          <div className="mb-3 flex items-center justify-between rounded-2xl bg-[var(--mm-accent-soft)] px-3 py-2 text-xs font-bold text-[var(--mm-accent-dark)]">
            <span className="flex items-center gap-1.5">
              <Bell className="h-3.5 w-3.5" />
              提醒时间：{formatFriendlyDateTime(draft.reminderAt)}
            </span>
            <button
              type="button"
              onClick={() => handleSetQuickReminder('clear')}
              aria-label="清除提醒"
              className="rounded-full p-0.5 hover:bg-black/10"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Title Input */}
        <input
          type="text"
          value={draft.title}
          onChange={(e) => updateDraft({ title: e.target.value })}
          placeholder="给小便签起个可爱的标题..."
          className="mb-2.5 w-full bg-transparent text-xl font-extrabold text-[var(--mm-ink)] placeholder:text-[var(--mm-ink-muted)]/60 focus:outline-none"
        />

        {/* Body Textarea */}
        <textarea
          value={draft.content}
          onChange={(e) => updateDraft({ content: e.target.value })}
          placeholder="记下今天的小开心、待办或闪过的灵感吧 ~"
          rows={5}
          className={`mb-3 w-full resize-none bg-transparent text-[var(--mm-ink)] placeholder:text-[var(--mm-ink-muted)]/55 focus:outline-none memo-font-${fontSize}`}
        />

        {/* Checklist Area */}
        {(showChecklistInput || draft.checklist.length > 0) && (
          <section
            className="mb-4 rounded-2xl border p-3"
            style={{
              backgroundColor: isDark
                ? 'rgba(255,255,255,0.05)'
                : 'rgba(255,255,255,0.65)',
              borderColor: border,
            }}
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-extrabold text-[var(--mm-ink)]">
                <CheckSquare className="h-3.5 w-3.5 text-[var(--mm-accent)]" />
                待办小清单
              </span>
              {draft.checklist.length > 0 && (
                <span className="rounded-full bg-[var(--mm-accent-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--mm-accent-dark)]">
                  已完成 {doneCount}/{draft.checklist.length}
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              {draft.checklist.map((item) => (
                <div key={item.id} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleChecklistItem(item.id)}
                    aria-label={item.done ? '标记未完成' : '标记已完成'}
                    className="mochi-btn flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2"
                    style={{
                      borderColor: item.done
                        ? 'var(--mm-accent)'
                        : 'var(--mm-ink-muted)',
                      backgroundColor: item.done ? 'var(--mm-accent)' : 'transparent',
                    }}
                  >
                    {item.done && (
                      <Check className="h-3 w-3 stroke-[3] text-[var(--mm-accent-text)]" />
                    )}
                  </button>
                  <input
                    type="text"
                    value={item.text}
                    onChange={(e) => handleEditChecklistItem(item.id, e.target.value)}
                    className={`flex-1 bg-transparent text-sm focus:outline-none ${
                      item.done
                        ? 'text-[var(--mm-ink-muted)] line-through'
                        : 'text-[var(--mm-ink)]'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveChecklistItem(item.id)}
                    aria-label="删除此待办"
                    className="rounded-full p-1 text-[var(--mm-ink-muted)] hover:text-rose-500"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-2.5 flex items-center gap-1.5">
              <input
                type="text"
                value={newCheckText}
                onChange={(e) => setNewCheckText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddChecklistItem();
                  }
                }}
                placeholder="输入待办事项，按回车添加..."
                className="flex-1 rounded-xl bg-black/5 px-3 py-1.5 text-xs text-[var(--mm-ink)] placeholder:text-[var(--mm-ink-muted)]/70 focus:outline-none focus:ring-2 focus:ring-[var(--mm-accent)]"
              />
              <button
                type="button"
                onClick={handleAddChecklistItem}
                aria-label="添加待办项"
                className="mochi-btn flex h-7 w-7 items-center justify-center rounded-xl bg-[var(--mm-accent)] text-[var(--mm-accent-text)]"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </section>
        )}

        {/* Doodle Preview */}
        {draft.doodleDataUrl && (
          <div className="relative mb-4 rounded-2xl border-2 border-white bg-white p-2 shadow-sm">
            <div className="mb-1 flex items-center justify-between px-1">
              <span className="text-[11px] font-bold text-[#8F756C]">
                🎨 我的小涂鸦
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowDoodle(true)}
                  className="rounded-full bg-[#FFE8EF] px-2 py-0.5 text-[11px] font-bold text-[#E55A7C]"
                >
                  继续画
                </button>
                <button
                  type="button"
                  onClick={() => updateDraft({ doodleDataUrl: undefined })}
                  className="rounded-full bg-black/5 px-2 py-0.5 text-[11px] font-bold text-[#8F756C]"
                >
                  移除
                </button>
              </div>
            </div>
            <img
              src={draft.doodleDataUrl}
              alt="手绘涂鸦"
              className="max-h-52 w-full rounded-xl object-contain"
            />
          </div>
        )}

        {/* Photo Polaroid Preview */}
        {draft.imageDataUrl && (
          <div className="relative mb-4 rounded-2xl border-2 border-white bg-white p-2 shadow-sm">
            <div className="mb-1 flex items-center justify-between px-1">
              <span className="text-[11px] font-bold text-[#8F756C]">
                📸 手账贴图
              </span>
              <button
                type="button"
                onClick={() => updateDraft({ imageDataUrl: undefined })}
                className="rounded-full bg-black/5 px-2 py-0.5 text-[11px] font-bold text-[#8F756C]"
              >
                移除
              </button>
            </div>
            <img
              src={draft.imageDataUrl}
              alt="手账照片"
              className="max-h-60 w-full rounded-xl object-cover"
            />
          </div>
        )}

        {/* Tags row */}
        <div className="flex flex-wrap items-center gap-1.5">
          {draft.tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 rounded-full bg-black/6 px-2.5 py-1 text-xs font-bold text-[var(--mm-ink)]"
            >
              #{tag}
              <button
                type="button"
                onClick={() => handleRemoveTag(tag)}
                aria-label={`移除标签 ${tag}`}
                className="rounded-full hover:text-rose-500"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
          {showTagInput ? (
            <div className="inline-flex items-center gap-1">
              <input
                type="text"
                autoFocus
                value={newTagText}
                onChange={(e) => setNewTagText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                  if (e.key === 'Escape') setShowTagInput(false);
                }}
                onBlur={handleAddTag}
                placeholder="输入标签"
                className="w-24 rounded-full bg-black/8 px-2.5 py-1 text-xs font-semibold text-[var(--mm-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--mm-accent)]"
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowTagInput(true)}
              className="mochi-btn inline-flex items-center gap-1 rounded-full border border-dashed border-[var(--mm-ink-muted)]/45 px-2.5 py-1 text-xs font-bold text-[var(--mm-ink-muted)]"
            >
              <Tag className="h-3 w-3" />
              加标签
            </button>
          )}
        </div>
      </div>

      {/* Expandable Cute Drawer Panels (Stationery / Stickers / Reminder) */}
      {activePanel !== 'none' && (
        <div
          className="animate-pop-in shrink-0 border-t px-4 py-3"
          style={{
            backgroundColor: 'var(--mm-surface)',
            borderColor: 'var(--mm-border)',
          }}
        >
          {activePanel === 'stationery' && (
            <div className="space-y-3">
              <div>
                <p className="mb-1.5 text-xs font-extrabold text-[var(--mm-ink-muted)]">
                  信纸颜色
                </p>
                <div className="flex items-center justify-between gap-1.5">
                  {(Object.keys(PAPER_STYLES) as PaperColor[]).map((colorId) => {
                    const st = PAPER_STYLES[colorId];
                    const selected = draft.paperColor === colorId;
                    return (
                      <button
                        key={colorId}
                        type="button"
                        onClick={() => updateDraft({ paperColor: colorId })}
                        title={st.label}
                        aria-label={`纸张颜色：${st.label}`}
                        className={`mochi-btn flex h-9 w-9 items-center justify-center rounded-full border-2 ${
                          selected
                            ? 'scale-110 border-[var(--mm-accent)] shadow-sm'
                            : 'border-[var(--mm-border)]'
                        }`}
                        style={{ backgroundColor: st.swatch }}
                      >
                        {selected && (
                          <Check className="h-4 w-4 text-[#5C433B]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-extrabold text-[var(--mm-ink-muted)]">
                  纸张底纹
                </p>
                <div className="grid grid-cols-4 gap-1.5">
                  {PAPER_PATTERNS.map((pat) => (
                    <button
                      key={pat.id}
                      type="button"
                      onClick={() =>
                        updateDraft({ paperPattern: pat.id as PaperPattern })
                      }
                      className={`mochi-btn rounded-xl py-1.5 text-xs font-bold ${
                        draft.paperPattern === pat.id
                          ? 'bg-[var(--mm-accent)] text-[var(--mm-accent-text)]'
                          : 'bg-[var(--mm-surface-soft)] text-[var(--mm-ink)]'
                      }`}
                    >
                      {pat.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-extrabold text-[var(--mm-ink-muted)]">
                  顶部和纸胶带
                </p>
                <div className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5">
                  {WASHI_TAPES.map((tape) => (
                    <button
                      key={tape.id}
                      type="button"
                      onClick={() =>
                        updateDraft({ washiTape: tape.id as WashiTapeStyle })
                      }
                      className={`mochi-btn shrink-0 rounded-xl border-2 px-3 py-1.5 text-xs font-bold ${
                        draft.washiTape === tape.id
                          ? 'border-[var(--mm-accent)] bg-[var(--mm-accent-soft)] text-[var(--mm-accent-dark)]'
                          : 'border-[var(--mm-border)] bg-[var(--mm-surface-soft)] text-[var(--mm-ink)]'
                      }`}
                    >
                      {tape.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activePanel === 'sticker' && (
            <div>
              <p className="mb-2 text-xs font-extrabold text-[var(--mm-ink-muted)]">
                挑一枚可爱心情贴纸 ✨
              </p>
              <div className="grid grid-cols-4 gap-2">
                {worldStickers.map((st) => {
                  const selected = draft.stickerId === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        updateDraft({ stickerId: st.id as StickerId });
                        setActivePanel('none');
                      }}
                      className={`mochi-btn flex flex-col items-center gap-0.5 rounded-2xl border-2 py-1.5 ${
                        selected
                          ? 'border-[var(--mm-accent)] bg-[var(--mm-accent-soft)]'
                          : 'border-transparent bg-[var(--mm-surface-soft)]'
                      }`}
                    >
                      <KawaiiSticker id={st.id} size={28} />
                      <span className="text-[10px] font-bold text-[var(--mm-ink)]">
                        {st.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activePanel === 'reminder' && (
            <div className="space-y-2.5">
              <p className="text-xs font-extrabold text-[var(--mm-ink-muted)]">
                设置小团子定时提醒 ⏰
              </p>
              <div className="grid grid-cols-4 gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSetQuickReminder('1h')}
                  className="mochi-btn rounded-xl bg-[var(--mm-surface-soft)] py-1.5 text-xs font-bold text-[var(--mm-ink)]"
                >
                  1小时后
                </button>
                <button
                  type="button"
                  onClick={() => handleSetQuickReminder('tonight')}
                  className="mochi-btn rounded-xl bg-[var(--mm-surface-soft)] py-1.5 text-xs font-bold text-[var(--mm-ink)]"
                >
                  今晚8点
                </button>
                <button
                  type="button"
                  onClick={() => handleSetQuickReminder('tomorrow')}
                  className="mochi-btn rounded-xl bg-[var(--mm-surface-soft)] py-1.5 text-xs font-bold text-[var(--mm-ink)]"
                >
                  明早9点
                </button>
                <button
                  type="button"
                  onClick={() => handleSetQuickReminder('clear')}
                  className="mochi-btn rounded-xl bg-rose-500/10 py-1.5 text-xs font-bold text-rose-500"
                >
                  清除
                </button>
              </div>
              <input
                type="datetime-local"
                value={toLocalInputDateTime(draft.reminderAt)}
                onChange={(e) => {
                  const val = e.target.value;
                  if (!val) {
                    updateDraft({ reminderAt: undefined, reminderNotified: false });
                  } else {
                    const parsed = new Date(val);
                    if (!Number.isNaN(parsed.getTime())) {
                      updateDraft({
                        reminderAt: parsed.toISOString(),
                        reminderNotified: false,
                      });
                    }
                  }
                }}
                className="w-full rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface-soft)] px-3 py-2 text-xs font-bold text-[var(--mm-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--mm-accent)]"
              />
            </div>
          )}
        </div>
      )}

      {/* Bottom Cute Stationery Toolbar */}
      <footer
        className="safe-bottom flex shrink-0 items-center justify-between border-t px-3 pt-2"
        style={{
          backgroundColor: 'var(--mm-surface)',
          borderColor: 'var(--mm-border)',
        }}
      >
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() =>
              setActivePanel((p) => (p === 'stationery' ? 'none' : 'stationery'))
            }
            className={`mochi-btn flex flex-col items-center gap-0.5 rounded-2xl px-2.5 py-1.5 text-[10px] font-bold ${
              activePanel === 'stationery'
                ? 'bg-[var(--mm-accent-soft)] text-[var(--mm-accent-dark)]'
                : 'text-[var(--mm-ink-muted)]'
            }`}
          >
            <Palette className="h-4.5 w-4.5" />
            换纸张
          </button>

          <button
            type="button"
            onClick={() => setShowChecklistInput((s) => !s)}
            className={`mochi-btn flex flex-col items-center gap-0.5 rounded-2xl px-2.5 py-1.5 text-[10px] font-bold ${
              showChecklistInput
                ? 'bg-[var(--mm-accent-soft)] text-[var(--mm-accent-dark)]'
                : 'text-[var(--mm-ink-muted)]'
            }`}
          >
            <CheckSquare className="h-4.5 w-4.5" />
            待办
          </button>

          <button
            type="button"
            onClick={() => setShowDoodle(true)}
            className={`mochi-btn flex flex-col items-center gap-0.5 rounded-2xl px-2.5 py-1.5 text-[10px] font-bold ${
              draft.doodleDataUrl
                ? 'bg-[var(--mm-accent-soft)] text-[var(--mm-accent-dark)]'
                : 'text-[var(--mm-ink-muted)]'
            }`}
          >
            <Brush className="h-4.5 w-4.5" />
            涂鸦
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={`mochi-btn flex flex-col items-center gap-0.5 rounded-2xl px-2.5 py-1.5 text-[10px] font-bold ${
              draft.imageDataUrl
                ? 'bg-[var(--mm-accent-soft)] text-[var(--mm-accent-dark)]'
                : 'text-[var(--mm-ink-muted)]'
            }`}
          >
            <ImageIcon className="h-4.5 w-4.5" />
            插图
          </button>

          <button
            type="button"
            onClick={() =>
              setActivePanel((p) => (p === 'reminder' ? 'none' : 'reminder'))
            }
            className={`mochi-btn flex flex-col items-center gap-0.5 rounded-2xl px-2.5 py-1.5 text-[10px] font-bold ${
              activePanel === 'reminder' || draft.reminderAt
                ? 'bg-[var(--mm-accent-soft)] text-[var(--mm-accent-dark)]'
                : 'text-[var(--mm-ink-muted)]'
            }`}
          >
            <Bell className="h-4.5 w-4.5" />
            提醒
          </button>
        </div>

        <span className="pr-1 text-[11px] font-bold text-[var(--mm-ink-muted)]">
          {charCount} 字
        </span>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handlePhotoChange}
          className="hidden"
        />
      </footer>

      {showDoodle && (
        <DoodlePad
          initialDataUrl={draft.doodleDataUrl}
          onSave={(url) => {
            updateDraft({ doodleDataUrl: url });
            setShowDoodle(false);
            onShowToast('小涂鸦画得太可爱啦 🎨');
          }}
          onClose={() => setShowDoodle(false)}
        />
      )}
    </div>
  );
};
