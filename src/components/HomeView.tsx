import React, { useMemo, useState } from 'react';
import {
  LayoutGrid,
  List,
  ListMusic,
  Music,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  ANIME_WORLDS,
  MUSIC_TRACKS,
  QUOTES_BY_WORLD,
  STICKER_LIST_BY_WORLD,
} from '../constants/themes';
import type {
  AnimeWorldId,
  MascotMood,
  Memo,
  MemoCategory,
  MusicTrackId,
  StickerId,
  UserSettings,
} from '../types/memo';
import { formatHeaderDate, getTimeGreeting } from '../utils/dateUtils';
import { MemoCard } from './MemoCard';
import { KawaiiMascot } from './icons/KawaiiMascot';
import { KawaiiSticker } from './icons/KawaiiStickers';

interface HomeViewProps {
  memos: Memo[];
  categories: MemoCategory[];
  settings: UserSettings;
  isDark: boolean;
  selectedTrackId: MusicTrackId;
  musicBoxPlaying: boolean;
  onToggleMusicBox: () => void;
  onOpenJukebox: () => void;
  onSwitchWorld: (world: AnimeWorldId) => void;
  onOpenMemo: (memo: Memo) => void;
  onCreateMemo: (categoryId?: string) => void;
  onTogglePin: (memoId: string) => void;
  onDeleteMemo: (memoId: string) => void;
  onToggleCheckItem: (memoId: string, itemId: string) => void;
  onToggleViewMode: () => void;
  onAddCategory: (name: string, sticker: StickerId) => void;
  onPokeMascot: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  memos,
  categories,
  settings,
  isDark,
  selectedTrackId,
  musicBoxPlaying,
  onToggleMusicBox,
  onOpenJukebox,
  onSwitchWorld,
  onOpenMemo,
  onCreateMemo,
  onTogglePin,
  onDeleteMemo,
  onToggleCheckItem,
  onToggleViewMode,
  onAddCategory,
  onPokeMascot,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [squishing, setSquishing] = useState(false);
  const [showAddCatModal, setShowAddCatModal] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatSticker, setNewCatSticker] = useState<StickerId>('sakura');

  const activeMemos = useMemo(
    () => memos.filter((m) => !m.deletedAt),
    [memos]
  );

  const totalTasks = useMemo(
    () => activeMemos.reduce((sum, m) => sum + m.checklist.length, 0),
    [activeMemos]
  );
  const completedTasks = useMemo(
    () =>
      activeMemos.reduce(
        (sum, m) => sum + m.checklist.filter((c) => c.done).length,
        0
      ),
    [activeMemos]
  );

  const mascotMood: MascotMood = useMemo(() => {
    if (squishing) return 'excited';
    if (totalTasks > 0 && completedTasks === totalTasks) return 'proud';
    const hour = new Date().getHours();
    if (hour >= 23 || hour < 6) return 'sleepy';
    if (activeMemos.length === 0) return 'shy';
    return 'happy';
  }, [squishing, totalTasks, completedTasks, activeMemos.length]);

  const filteredMemos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeMemos
      .filter((m) => {
        if (selectedCategory !== 'all' && m.categoryId !== selectedCategory) {
          return false;
        }
        if (!q) return true;
        const inTitle = m.title.toLowerCase().includes(q);
        const inContent = m.content.toLowerCase().includes(q);
        const inTags = m.tags.some((t) => t.toLowerCase().includes(q));
        const inChecklist = m.checklist.some((c) =>
          c.text.toLowerCase().includes(q)
        );
        return inTitle || inContent || inTags || inChecklist;
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      });
  }, [activeMemos, selectedCategory, searchQuery]);

  const pinnedMemos = useMemo(
    () => filteredMemos.filter((m) => m.pinned),
    [filteredMemos]
  );
  const regularMemos = useMemo(
    () => filteredMemos.filter((m) => !m.pinned),
    [filteredMemos]
  );

  const categoryMap = useMemo(() => {
    const map = new Map<string, MemoCategory>();
    categories.forEach((c) => map.set(c.id, c));
    return map;
  }, [categories]);

  const worldMeta = ANIME_WORLDS[settings.animeWorld] ?? ANIME_WORLDS.clannad;
  const worldQuotes =
    QUOTES_BY_WORLD[settings.animeWorld] ?? QUOTES_BY_WORLD.clannad;
  const worldStickers =
    STICKER_LIST_BY_WORLD[settings.animeWorld] ?? STICKER_LIST_BY_WORLD.clannad;

  const currentTrackShort =
    selectedTrackId === 'custom-audio'
      ? settings.customAudioName?.slice(0, 8) || '本地音乐'
      : MUSIC_TRACKS[selectedTrackId]?.shortTitle ?? worldMeta.musicButtonLabel;

  const currentTrackLyric =
    selectedTrackId === 'custom-audio'
      ? `🎵 正在播放：${settings.customAudioName || '本地导入原曲'} ~`
      : MUSIC_TRACKS[selectedTrackId]?.lyricBanner ?? worldMeta.musicPlayingLyric;

  const handleMascotTap = () => {
    setSquishing(true);
    setQuoteIdx((prev) => (prev + 1) % worldQuotes.length);
    onPokeMascot();
    window.setTimeout(() => setSquishing(false), 520);
  };

  const handleCreateCategory = () => {
    const clean = newCatName.trim();
    if (!clean) return;
    onAddCategory(clean, newCatSticker);
    setNewCatName('');
    setShowAddCatModal(false);
  };

  const renderMasonry = (list: Memo[], forceSingle = false) => {
    if (settings.viewMode === 'list' || forceSingle || list.length === 1) {
      return (
        <div className="space-y-3.5">
          {list.map((memo) => (
            <MemoCard
              key={memo.id}
              memo={memo}
              category={categoryMap.get(memo.categoryId)}
              isDark={isDark}
              showWashiTape={settings.showWashiTape}
              fontSize={settings.fontSize}
              onOpen={onOpenMemo}
              onTogglePin={onTogglePin}
              onDelete={onDeleteMemo}
              onToggleCheckItem={onToggleCheckItem}
            />
          ))}
        </div>
      );
    }

    const leftCol: Memo[] = [];
    const rightCol: Memo[] = [];
    list.forEach((m, index) => {
      if (index % 2 === 0) leftCol.push(m);
      else rightCol.push(m);
    });

    return (
      <div className="grid grid-cols-2 items-start gap-3">
        <div className="space-y-3.5">
          {leftCol.map((memo) => (
            <MemoCard
              key={memo.id}
              memo={memo}
              category={categoryMap.get(memo.categoryId)}
              isDark={isDark}
              showWashiTape={settings.showWashiTape}
              fontSize={settings.fontSize}
              compact
              onOpen={onOpenMemo}
              onTogglePin={onTogglePin}
              onDelete={onDeleteMemo}
              onToggleCheckItem={onToggleCheckItem}
            />
          ))}
        </div>
        <div className="space-y-3.5 pt-1">
          {rightCol.map((memo) => (
            <MemoCard
              key={memo.id}
              memo={memo}
              category={categoryMap.get(memo.categoryId)}
              isDark={isDark}
              showWashiTape={settings.showWashiTape}
              fontSize={settings.fontSize}
              compact
              onOpen={onOpenMemo}
              onTogglePin={onTogglePin}
              onDelete={onDeleteMemo}
              onToggleCheckItem={onToggleCheckItem}
            />
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="px-4 pb-28 pt-2">
      {/* Cute CLANNAD Dango Family Companion Greeting Card */}
      <section
        className="mb-3.5 flex items-center gap-3 rounded-[26px] border-2 px-3.5 py-3 shadow-xs"
        style={{
          backgroundColor: 'var(--mm-surface)',
          borderColor: 'var(--mm-border)',
          boxShadow: '0 4px 0 var(--mm-border), 0 8px 20px var(--mm-shadow)',
        }}
      >
        <div className="flex shrink-0 flex-col items-center gap-1">
          <button
            type="button"
            onClick={handleMascotTap}
            aria-label="戳一戳小团子"
            title="戳一戳吉祥物（会按顺序弹出当前歌曲的音符哦！）"
            className="cursor-pointer focus:outline-none"
          >
            <KawaiiMascot
              mood={mascotMood}
              size={66}
              squishing={squishing}
              singing={musicBoxPlaying}
            />
          </button>
          <button
            type="button"
            onClick={() =>
              onSwitchWorld(
                settings.animeWorld === 'clannad' ? 'k-on' : 'clannad'
              )
            }
            title="点击快速切换动漫主题（CLANNAD ⇄ 轻音少女）"
            className="mochi-btn whitespace-nowrap rounded-full border border-[var(--mm-border)] bg-[var(--mm-surface-soft)] px-2 py-0.5 text-[9.5px] font-extrabold text-[var(--mm-ink)]"
          >
            {worldMeta.badgeEmoji} {worldMeta.shortName}
          </button>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <span className="whitespace-nowrap text-[10.5px] font-bold text-[var(--mm-ink-muted)]">
              {formatHeaderDate()}
            </span>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={onToggleMusicBox}
                aria-label={
                  musicBoxPlaying
                    ? `停止播放 ${currentTrackShort}`
                    : `播放 ${currentTrackShort}`
                }
                title={`播放 / 停止：${currentTrackShort}`}
                className={`mochi-btn inline-flex max-w-[106px] items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold transition-colors ${
                  musicBoxPlaying
                    ? 'bg-[var(--mm-accent)] text-[var(--mm-accent-text)] shadow-xs'
                    : 'bg-[var(--mm-accent-soft)] text-[var(--mm-accent-dark)]'
                }`}
              >
                <Music
                  className={`h-2.5 w-2.5 shrink-0 ${
                    musicBoxPlaying ? 'animate-bounce' : ''
                  }`}
                />
                <span className="truncate">
                  {musicBoxPlaying ? '演奏中 ♪' : currentTrackShort}
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenJukebox}
                aria-label="打开动漫点歌台换歌"
                title="换一首歌（8 首 CLANNAD & 轻音少女名曲 / 本地音乐）"
                className="mochi-btn inline-flex items-center gap-0.5 rounded-full border border-[var(--mm-border)] bg-[var(--mm-surface-soft)] px-2 py-0.5 text-[10px] font-extrabold text-[var(--mm-ink)]"
              >
                <ListMusic className="h-3 w-3 text-[var(--mm-accent)]" />
                换歌
              </button>
            </div>
          </div>
          <h1 className="mt-0.5 truncate text-[16.5px] font-extrabold tracking-tight text-[var(--mm-ink)]">
            {getTimeGreeting()}，{settings.nickname}
          </h1>
          <p className="mt-1 inline-block rounded-2xl bg-[var(--mm-surface-soft)] px-2.5 py-1 text-[11.5px] font-semibold leading-snug text-[var(--mm-ink-muted)]">
            {musicBoxPlaying
              ? currentTrackLyric
              : worldQuotes[quoteIdx % worldQuotes.length]}
          </p>
        </div>
      </section>

      {/* Search Bar & View Toggle */}
      <div className="mb-3 flex items-center gap-2">
        <div
          className="flex flex-1 items-center gap-2 rounded-full border-2 px-3.5 py-2 shadow-2xs transition-colors focus-within:border-[var(--mm-accent)]"
          style={{
            backgroundColor: 'var(--mm-surface)',
            borderColor: 'var(--mm-border)',
          }}
        >
          <Search className="h-4 w-4 shrink-0 text-[var(--mm-ink-muted)]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索备忘录、待办或 #标签..."
            aria-label="搜索备忘录"
            className="w-full bg-transparent text-[13.5px] font-semibold text-[var(--mm-ink)] placeholder:text-[var(--mm-ink-muted)]/70 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="清空搜索"
              className="rounded-full p-0.5 text-[var(--mm-ink-muted)] hover:bg-black/5"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleViewMode}
          aria-label={
            settings.viewMode === 'masonry' ? '切换为单列手账' : '切换为双列便签墙'
          }
          title={settings.viewMode === 'masonry' ? '切为单列' : '切为双列便签墙'}
          className="mochi-btn flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2"
          style={{
            backgroundColor: 'var(--mm-surface)',
            borderColor: 'var(--mm-border)',
            color: 'var(--mm-ink)',
          }}
        >
          {settings.viewMode === 'masonry' ? (
            <List className="h-4.5 w-4.5" />
          ) : (
            <LayoutGrid className="h-4.5 w-4.5" />
          )}
        </button>
      </div>

      {/* Category Notebook Pills */}
      <div className="no-scrollbar mb-4 flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`mochi-btn flex shrink-0 items-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 text-xs font-extrabold transition-all ${
            selectedCategory === 'all'
              ? 'border-[var(--mm-accent)] bg-[var(--mm-accent)] text-[var(--mm-accent-text)] shadow-xs'
              : 'border-[var(--mm-border)] bg-[var(--mm-surface)] text-[var(--mm-ink)]'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          全部
          <span className="opacity-80">{activeMemos.length}</span>
        </button>

        {categories.map((cat) => {
          const count = activeMemos.filter((m) => m.categoryId === cat.id).length;
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`mochi-btn flex shrink-0 items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-xs font-extrabold transition-all ${
                active
                  ? 'border-[var(--mm-accent)] bg-[var(--mm-accent)] text-[var(--mm-accent-text)] shadow-xs'
                  : 'border-[var(--mm-border)] bg-[var(--mm-surface)] text-[var(--mm-ink)]'
              }`}
            >
              <KawaiiSticker id={cat.sticker} size={17} />
              {cat.name}
              {count > 0 && <span className="opacity-75">{count}</span>}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setShowAddCatModal(true)}
          aria-label="新建分类小本本"
          className="mochi-btn flex shrink-0 items-center gap-1 rounded-full border-2 border-dashed border-[var(--mm-border)] bg-[var(--mm-surface-soft)] px-3 py-1.5 text-xs font-bold text-[var(--mm-ink-muted)]"
        >
          <Plus className="h-3.5 w-3.5" />
          小本本
        </button>
      </div>

      {/* Memos Content */}
      {filteredMemos.length === 0 ? (
        <div
          className="animate-pop-in mt-6 flex flex-col items-center rounded-[28px] border-2 border-dashed px-6 py-10 text-center"
          style={{
            backgroundColor: 'var(--mm-surface)',
            borderColor: 'var(--mm-border)',
          }}
        >
          <KawaiiMascot mood="writing" size={92} />
          <h2 className="mt-3 text-base font-extrabold text-[var(--mm-ink)]">
            {searchQuery
              ? '团子翻遍口袋也没找到这条备忘录~'
              : '这个小本本还是空空的呢'}
          </h2>
          <p className="mt-1 text-xs text-[var(--mm-ink-muted)]">
            {searchQuery
              ? '换个关键词试试，或者写一条新的吧'
              : '点下面按钮记下此刻的灵感或小待办吧 ✨'}
          </p>
          <button
            type="button"
            onClick={() =>
              onCreateMemo(selectedCategory === 'all' ? 'daily' : selectedCategory)
            }
            className="mochi-btn mt-4 flex items-center gap-1.5 rounded-full bg-[var(--mm-accent)] px-5 py-2.5 text-sm font-extrabold text-[var(--mm-accent-text)] shadow-sm"
          >
            <Plus className="h-4 w-4 stroke-[2.8]" />
            写一条可爱的备忘录
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {pinnedMemos.length > 0 && (
            <section>
              <div className="mb-2.5 flex items-center gap-1.5 px-1">
                <span className="text-xs font-extrabold tracking-wide text-[var(--mm-ink-muted)]">
                  📌 置顶便签 ({pinnedMemos.length})
                </span>
              </div>
              {renderMasonry(pinnedMemos)}
            </section>
          )}

          {regularMemos.length > 0 && (
            <section>
              {pinnedMemos.length > 0 && (
                <div className="mb-2.5 flex items-center gap-1.5 px-1">
                  <span className="text-xs font-extrabold tracking-wide text-[var(--mm-ink-muted)]">
                    ✨ 更多便签 ({regularMemos.length})
                  </span>
                </div>
              )}
              {renderMasonry(regularMemos)}
            </section>
          )}
        </div>
      )}

      {/* New Category Modal */}
      {showAddCatModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="新建分类小本本"
        >
          <div
            className="animate-pop-in w-full max-w-[350px] rounded-[28px] border-2 p-5 shadow-xl"
            style={{
              backgroundColor: 'var(--mm-surface)',
              borderColor: 'var(--mm-border)',
            }}
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[var(--mm-ink)]">
                📔 新建小本本分类
              </h3>
              <button
                type="button"
                onClick={() => setShowAddCatModal(false)}
                className="rounded-full p-1 text-[var(--mm-ink-muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <input
              type="text"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreateCategory();
              }}
              maxLength={10}
              placeholder="比如：美食、旅行、追剧..."
              className="mb-3 w-full rounded-2xl border-2 border-[var(--mm-border)] bg-[var(--mm-surface-soft)] px-3.5 py-2.5 text-sm font-bold text-[var(--mm-ink)] focus:border-[var(--mm-accent)] focus:outline-none"
            />

            <p className="mb-2 text-xs font-bold text-[var(--mm-ink-muted)]">
              选一个封面贴纸
            </p>
            <div className="mb-4 grid grid-cols-6 gap-1.5">
              {worldStickers.slice(0, 12).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setNewCatSticker(st.id)}
                  className={`mochi-btn flex items-center justify-center rounded-xl border-2 p-1.5 ${
                    newCatSticker === st.id
                      ? 'border-[var(--mm-accent)] bg-[var(--mm-accent-soft)]'
                      : 'border-transparent bg-[var(--mm-surface-soft)]'
                  }`}
                >
                  <KawaiiSticker id={st.id} size={24} />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleCreateCategory}
              disabled={!newCatName.trim()}
              className="mochi-btn w-full rounded-full bg-[var(--mm-accent)] py-2.5 text-sm font-extrabold text-[var(--mm-accent-text)] disabled:opacity-45"
            >
              创建小本本 ✨
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
