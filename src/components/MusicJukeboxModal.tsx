import React, { useEffect, useRef, useState } from 'react';
import {
  Disc3,
  FolderOpen,
  Music,
  Pause,
  Play,
  Repeat,
  Repeat1,
  SkipBack,
  SkipForward,
  Trash2,
  X,
} from 'lucide-react';
import { MUSIC_TRACKS, TRACKS_BY_WORLD } from '../constants/themes';
import type {
  AnimeWorldId,
  BuiltinTrackId,
  MusicAudioMode,
  MusicTrackId,
} from '../types/memo';
import {
  seekMusicTo,
  subscribeMusicProgress,
  type MusicProgressSnapshot,
} from '../utils/sounds';

interface MusicJukeboxModalProps {
  activeWorld: AnimeWorldId;
  selectedTrackId: MusicTrackId;
  audioMode: MusicAudioMode;
  loopSingle: boolean;
  isPlaying: boolean;
  customAudioName?: string;
  hasCustomAudio: boolean;
  onSelectTrack: (trackId: MusicTrackId, autoPlay: boolean) => void;
  onChangeAudioMode: (mode: MusicAudioMode) => void;
  onToggleLoopSingle: () => void;
  onStepTrack: (dir: -1 | 1) => void;
  onTogglePlay: () => void;
  onUploadCustomAudio: (file: File) => void;
  onRemoveCustomAudio: () => void;
  onClose: () => void;
}

function formatMMSS(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const total = Math.floor(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const MusicJukeboxModal: React.FC<MusicJukeboxModalProps> = ({
  activeWorld,
  selectedTrackId,
  audioMode,
  loopSingle,
  isPlaying,
  customAudioName,
  hasCustomAudio,
  onSelectTrack,
  onChangeAudioMode,
  onToggleLoopSingle,
  onStepTrack,
  onTogglePlay,
  onUploadCustomAudio,
  onRemoveCustomAudio,
  onClose,
}) => {
  const [tab, setTab] = useState<'clannad' | 'k-on' | 'all'>(activeWorld);
  const [progress, setProgress] = useState<MusicProgressSnapshot>({
    currentTime: 0,
    duration: 0,
    isPlaying,
    trackId: selectedTrackId,
    mode: audioMode,
  });
  const audioInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return subscribeMusicProgress((snap) => setProgress(snap));
  }, []);

  const visibleTrackIds: BuiltinTrackId[] =
    tab === 'all'
      ? [...TRACKS_BY_WORLD['k-on'], ...TRACKS_BY_WORLD.clannad]
      : TRACKS_BY_WORLD[tab];

  const currentTitle =
    selectedTrackId === 'custom-audio'
      ? customAudioName || '我的本地音乐'
      : MUSIC_TRACKS[selectedTrackId]?.title ?? '团子大家族';

  const currentArtist =
    selectedTrackId === 'custom-audio'
      ? '本地导入原曲'
      : audioMode === 'musicbox'
        ? '水晶八音盒 / 轻音纯享版'
        : `${MUSIC_TRACKS[selectedTrackId]?.artist ?? ''} · 原版完整音源`;

  const showSeekBar =
    audioMode === 'original' || selectedTrackId === 'custom-audio';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="动漫点歌台"
      onClick={onClose}
    >
      <div
        className="animate-pop-in flex max-h-[86dvh] w-full max-w-[392px] flex-col overflow-hidden rounded-[28px] border-2 p-4 shadow-2xl"
        style={{
          backgroundColor: 'var(--mm-surface)',
          borderColor: 'var(--mm-border)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header + Mode Switcher */}
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[var(--mm-accent-soft)] text-[var(--mm-accent-dark)]">
              <Disc3 className={`h-5 w-5 ${isPlaying ? 'animate-spin' : ''}`} />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-[var(--mm-ink)]">
                🎧 动漫原曲点歌台
              </h3>
              <p className="text-[10.5px] font-semibold text-[var(--mm-ink-muted)]">
                内置 8 首完整原唱原声 · 支持连播与八音盒切换
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭点歌台"
            className="mochi-btn flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--mm-surface-soft)] text-[var(--mm-ink)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Audio Mode Switch: 原版原曲 vs 八音盒轻音 */}
        <div className="mb-2.5 flex items-center justify-between rounded-2xl bg-[var(--mm-surface-soft)] p-1">
          <button
            type="button"
            onClick={() => onChangeAudioMode('original')}
            className={`mochi-btn flex-1 rounded-xl py-1.5 text-xs font-extrabold transition-all ${
              audioMode === 'original'
                ? 'bg-[var(--mm-accent)] text-[var(--mm-accent-text)] shadow-xs'
                : 'text-[var(--mm-ink-muted)]'
            }`}
          >
            🎤 原版人声原曲
          </button>
          <button
            type="button"
            onClick={() => onChangeAudioMode('musicbox')}
            className={`mochi-btn flex-1 rounded-xl py-1.5 text-xs font-extrabold transition-all ${
              audioMode === 'musicbox'
                ? 'bg-[var(--mm-accent)] text-[var(--mm-accent-text)] shadow-xs'
                : 'text-[var(--mm-ink-muted)]'
            }`}
          >
            🎐 八音盒轻音版
          </button>
        </div>

        {/* Mini Walkman Now-Playing Deck */}
        <div
          className="mb-3 rounded-2xl border-2 px-3.5 py-2.5"
          style={{
            backgroundColor: 'var(--mm-surface-soft)',
            borderColor: 'var(--mm-border)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-extrabold text-[var(--mm-ink)]">
                {currentTitle}
              </p>
              <p className="truncate text-[10.5px] font-semibold text-[var(--mm-ink-muted)]">
                {currentArtist}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={onToggleLoopSingle}
                title={loopSingle ? '当前：单曲循环' : '当前：列表顺序连播'}
                aria-label={loopSingle ? '切换为列表连播' : '切换为单曲循环'}
                className="mochi-btn flex h-7.5 w-7.5 items-center justify-center rounded-full bg-[var(--mm-surface)] text-[var(--mm-ink-muted)]"
              >
                {loopSingle ? (
                  <Repeat1 className="h-3.5 w-3.5 text-[var(--mm-accent)]" />
                ) : (
                  <Repeat className="h-3.5 w-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => onStepTrack(-1)}
                aria-label="上一首"
                className="mochi-btn flex h-7.5 w-7.5 items-center justify-center rounded-full bg-[var(--mm-surface)] text-[var(--mm-ink)]"
              >
                <SkipBack className="h-3.5 w-3.5 fill-current" />
              </button>
              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={isPlaying ? '暂停' : '播放'}
                className="mochi-btn flex h-8.5 w-8.5 items-center justify-center rounded-full bg-[var(--mm-accent)] text-[var(--mm-accent-text)] shadow-xs"
              >
                {isPlaying ? (
                  <Pause className="h-4 w-4 fill-current" />
                ) : (
                  <Play className="ml-0.5 h-4 w-4 fill-current" />
                )}
              </button>
              <button
                type="button"
                onClick={() => onStepTrack(1)}
                aria-label="下一首"
                className="mochi-btn flex h-7.5 w-7.5 items-center justify-center rounded-full bg-[var(--mm-surface)] text-[var(--mm-ink)]"
              >
                <SkipForward className="h-3.5 w-3.5 fill-current" />
              </button>
            </div>
          </div>

          {showSeekBar && (
            <div className="mt-2 flex items-center gap-2">
              <span className="w-8 text-[10px] font-bold tabular-nums text-[var(--mm-ink-muted)]">
                {formatMMSS(progress.currentTime)}
              </span>
              <input
                type="range"
                min={0}
                max={progress.duration > 0 ? progress.duration : 100}
                step={0.5}
                value={progress.duration > 0 ? progress.currentTime : 0}
                disabled={progress.duration <= 0}
                onChange={(e) => seekMusicTo(Number(e.target.value))}
                aria-label="歌曲播放进度"
                className="h-1.5 flex-1 cursor-pointer accent-[var(--mm-accent)]"
              />
              <span className="w-8 text-right text-[10px] font-bold tabular-nums text-[var(--mm-ink-muted)]">
                {formatMMSS(progress.duration)}
              </span>
            </div>
          )}
        </div>

        {/* Series Filter Tabs */}
        <div className="mb-2.5 grid grid-cols-3 gap-1.5 rounded-2xl bg-[var(--mm-surface-soft)] p-1">
          <button
            type="button"
            onClick={() => setTab('k-on')}
            className={`mochi-btn rounded-xl py-1.5 text-xs font-extrabold transition-all ${
              tab === 'k-on'
                ? 'bg-[var(--mm-accent)] text-[var(--mm-accent-text)] shadow-xs'
                : 'text-[var(--mm-ink-muted)]'
            }`}
          >
            🎸 轻音少女
          </button>
          <button
            type="button"
            onClick={() => setTab('clannad')}
            className={`mochi-btn rounded-xl py-1.5 text-xs font-extrabold transition-all ${
              tab === 'clannad'
                ? 'bg-[var(--mm-accent)] text-[var(--mm-accent-text)] shadow-xs'
                : 'text-[var(--mm-ink-muted)]'
            }`}
          >
            🌸 CLANNAD
          </button>
          <button
            type="button"
            onClick={() => setTab('all')}
            className={`mochi-btn rounded-xl py-1.5 text-xs font-extrabold transition-all ${
              tab === 'all'
                ? 'bg-[var(--mm-accent)] text-[var(--mm-accent-text)] shadow-xs'
                : 'text-[var(--mm-ink-muted)]'
            }`}
          >
            ✨ 全部 (8)
          </button>
        </div>

        {/* Track List */}
        <div className="soft-scroll flex-1 space-y-2 overflow-y-auto pr-0.5">
          {visibleTrackIds.map((id) => {
            const track = MUSIC_TRACKS[id];
            const isSelected = selectedTrackId === id;
            const isThisPlaying = isSelected && isPlaying;

            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  if (isSelected) {
                    onTogglePlay();
                  } else {
                    onSelectTrack(id, true);
                  }
                }}
                className={`mochi-btn flex w-full items-center gap-3 rounded-2xl border-2 px-3 py-2 text-left transition-all ${
                  isSelected
                    ? 'border-[var(--mm-accent)] bg-[var(--mm-accent-soft)]/70'
                    : 'border-[var(--mm-border)] bg-[var(--mm-surface)] hover:bg-[var(--mm-surface-soft)]'
                }`}
              >
                <span
                  className={`flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-xl ${
                    isSelected
                      ? 'bg-[var(--mm-accent)] text-[var(--mm-accent-text)]'
                      : 'bg-[var(--mm-surface-soft)] text-[var(--mm-ink-muted)]'
                  }`}
                >
                  {isThisPlaying ? (
                    <Pause className="h-3.5 w-3.5 fill-current" />
                  ) : (
                    <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                  )}
                </span>

                <div className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-extrabold text-[var(--mm-ink)]">
                    {track.title}
                  </span>
                  <p className="mt-0.5 truncate text-[10.5px] font-semibold text-[var(--mm-ink-muted)]">
                    {track.subtitle}
                  </p>
                </div>

                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                    isSelected
                      ? 'bg-[var(--mm-accent)] text-[var(--mm-accent-text)]'
                      : 'bg-[var(--mm-surface-soft)] text-[var(--mm-ink-muted)]'
                  }`}
                >
                  {isThisPlaying ? '播放中 ♪' : track.tag}
                </span>
              </button>
            );
          })}

          {hasCustomAudio && (
            <div
              className={`flex items-center gap-2.5 rounded-2xl border-2 px-3 py-2 ${
                selectedTrackId === 'custom-audio'
                  ? 'border-[var(--mm-accent)] bg-[var(--mm-accent-soft)]/70'
                  : 'border-[var(--mm-border)] bg-[var(--mm-surface)]'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  if (selectedTrackId === 'custom-audio') {
                    onTogglePlay();
                  } else {
                    onSelectTrack('custom-audio', true);
                  }
                }}
                className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
              >
                <span className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-xl bg-[var(--mm-accent)] text-[var(--mm-accent-text)]">
                  {selectedTrackId === 'custom-audio' && isPlaying ? (
                    <Pause className="h-3.5 w-3.5 fill-current" />
                  ) : (
                    <Music className="h-3.5 w-3.5" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-extrabold text-[var(--mm-ink)]">
                    {customAudioName || '我的本地音乐'}
                  </p>
                  <p className="text-[10.5px] font-semibold text-[var(--mm-ink-muted)]">
                    自定义导入音频
                  </p>
                </div>
              </button>
              <button
                type="button"
                onClick={onRemoveCustomAudio}
                aria-label="移除本地音乐"
                className="rounded-full p-1.5 text-[var(--mm-ink-muted)] hover:bg-rose-500/10 hover:text-rose-500"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Footer: Upload Additional Local MP3 */}
        <div className="mt-2.5 border-t border-[var(--mm-border)] pt-2.5">
          <button
            type="button"
            onClick={() => audioInputRef.current?.click()}
            className="mochi-btn flex w-full items-center justify-center gap-1.5 rounded-2xl bg-[var(--mm-surface-soft)] py-2 text-xs font-extrabold text-[var(--mm-ink)]"
          >
            <FolderOpen className="h-3.5 w-3.5 text-[var(--mm-accent)]" />
            导入其他本地音乐 (MP3 / M4A / FLAC)
          </button>
          <input
            ref={audioInputRef}
            type="file"
            accept="audio/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onUploadCustomAudio(file);
              e.target.value = '';
            }}
          />
        </div>
      </div>
    </div>
  );
};
