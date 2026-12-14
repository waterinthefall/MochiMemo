import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Bell, MonitorSmartphone, Sparkles, X } from 'lucide-react';
import {
  ANIME_WORLDS,
  APP_THEMES,
  DEFAULT_CATEGORIES,
  DEFAULT_SETTINGS,
  MUSIC_TRACKS,
  PAPER_STYLES,
  TRACKS_BY_WORLD,
  createSeedMemos,
  normalizeAnimeWorld,
  normalizeThemeId,
} from './constants/themes';
import { AnimeWorldContext } from './context/AnimeWorldContext';
import type {
  ActiveTab,
  AnimeWorldId,
  AppThemeId,
  BuiltinTrackId,
  Memo,
  MemoCategory,
  MusicAudioMode,
  MusicTrackId,
  PaperColor,
  StickerId,
  UserSettings,
  WashiTapeStyle,
} from './types/memo';
import {
  cancelNativeReminder,
  scheduleNativeReminder,
  syncStatusBarTheme,
  triggerHaptic,
} from './utils/nativeBridge';
import {
  playCuteSound,
  playSelectedMusicTrack,
  stopDangoMusicBox,
  unlockMobileAudio,
} from './utils/sounds';
import {
  createBackupPayload,
  generateId,
  loadAppState,
  parseBackupPayload,
  saveCategories,
  saveMemos,
  saveSettings,
} from './utils/storage';
import { BottomNav } from './components/BottomNav';
import { CalendarView } from './components/CalendarView';
import { HomeView } from './components/HomeView';
import { MemoEditorSheet } from './components/MemoEditorSheet';
import { MusicJukeboxModal } from './components/MusicJukeboxModal';
import { SettingsView } from './components/SettingsView';
import { SakuraAmbience } from './components/SakuraAmbience';
import { TodoHubView } from './components/TodoHubView';
import { KawaiiMascot } from './components/icons/KawaiiMascot';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const RANDOM_PAPERS: PaperColor[] = [
  'cream',
  'strawberry',
  'butter',
  'mint',
  'sky',
  'lavender',
  'peach',
];

const RANDOM_TAPES: WashiTapeStyle[] = [
  'strawberry-dots',
  'matcha-gingham',
  'sky-stripes',
  'star-candy',
  'lavender-hearts',
];

function applyThemeToDocument(themeId: UserSettings['theme']) {
  const palette = APP_THEMES[normalizeThemeId(themeId)];
  const root = document.documentElement;
  root.style.setProperty('--mm-bg', palette.bg);
  root.style.setProperty('--mm-bg-dot', palette.bgDot);
  root.style.setProperty('--mm-surface', palette.surface);
  root.style.setProperty('--mm-surface-soft', palette.surfaceSoft);
  root.style.setProperty('--mm-ink', palette.ink);
  root.style.setProperty('--mm-ink-muted', palette.inkMuted);
  root.style.setProperty('--mm-accent', palette.accent);
  root.style.setProperty('--mm-accent-dark', palette.accentDark);
  root.style.setProperty('--mm-accent-soft', palette.accentSoft);
  root.style.setProperty('--mm-accent-text', palette.accentText);
  root.style.setProperty('--mm-border', palette.border);
  root.style.setProperty('--mm-shadow', palette.shadow);
  root.style.setProperty('--mm-nav-bg', palette.navBg);
  root.style.setProperty('--mm-outer-bg', palette.outerBg);
  void syncStatusBarTheme(palette.statusBarColor, palette.isDark);
}

export function App() {
  const [ready, setReady] = useState(false);
  const [memos, setMemos] = useState<Memo[]>([]);
  const [categories, setCategories] = useState<MemoCategory[]>(DEFAULT_CATEGORIES);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [editingMemo, setEditingMemo] = useState<{
    memo: Memo;
    isNew: boolean;
    openDoodleOnMount?: boolean;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [dueReminderMemo, setDueReminderMemo] = useState<Memo | null>(null);
  const [musicBoxPlaying, setMusicBoxPlaying] = useState(false);
  const [showJukebox, setShowJukebox] = useState(false);
  const [installPromptEvent, setInstallPromptEvent] =
    useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const unlock = () => unlockMobileAudio();
    window.addEventListener('touchstart', unlock, { passive: true });
    window.addEventListener('touchend', unlock, { passive: true });
    window.addEventListener('click', unlock, { passive: true });
    return () => {
      window.removeEventListener('touchstart', unlock);
      window.removeEventListener('touchend', unlock);
      window.removeEventListener('click', unlock);
      stopDangoMusicBox();
    };
  }, []);

  const toastTimerRef = useRef<number | null>(null);
  const mainScrollRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (mainScrollRef.current) {
      mainScrollRef.current.scrollTop = 0;
    }
  }, [activeTab]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2400);
  }, []);

  // Load persisted data on startup
  useEffect(() => {
    let mounted = true;
    loadAppState().then((state) => {
      if (!mounted) return;
      setMemos(state.memos);
      setCategories(state.categories);
      setSettings(state.settings);
      applyThemeToDocument(state.settings.theme);
      setReady(true);

      // Handle PWA shortcut query params (?action=new or ?tab=todo)
      const params = new URLSearchParams(window.location.search);
      if (params.get('tab') === 'todo') {
        setActiveTab('todo');
      } else if (params.get('action') === 'new') {
        const nowIso = new Date().toISOString();
        setEditingMemo({
          isNew: true,
          memo: {
            id: generateId('memo'),
            title: '',
            content: '',
            checklist: [],
            categoryId: 'daily',
            tags: [],
            paperColor: 'strawberry',
            paperPattern: 'dots',
            washiTape: 'strawberry-dots',
            stickerId: 'mochi',
            pinned: false,
            createdAt: nowIso,
            updatedAt: nowIso,
          },
        });
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Apply theme CSS tokens when theme changes
  useEffect(() => {
    applyThemeToDocument(settings.theme);
  }, [settings.theme]);

  // Listen for PWA install prompt
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPromptEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // In-app reminder watcher (runs every 20 seconds)
  useEffect(() => {
    if (!ready) return;
    const checkDue = () => {
      const now = Date.now();
      const due = memos.find(
        (m) =>
          !m.deletedAt &&
          m.reminderAt &&
          !m.reminderNotified &&
          new Date(m.reminderAt).getTime() <= now
      );
      if (due) {
        setDueReminderMemo(due);
        playCuteSound('celebrate', settings.soundEnabled);
        void triggerHaptic(settings.hapticsEnabled, 'medium');
        setMemos((prev) => {
          const next = prev.map((item) =>
            item.id === due.id ? { ...item, reminderNotified: true } : item
          );
          void saveMemos(next);
          return next;
        });
        if (
          typeof Notification !== 'undefined' &&
          Notification.permission === 'granted'
        ) {
          try {
            new Notification(`🍡 团子提醒：${due.title || '小备忘'}`, {
              body: due.content.slice(0, 80) || '打开团子备忘录看看吧~',
              icon: './icons/icon-192.png',
            });
          } catch {
            // In-app banner already displayed
          }
        }
      }
    };
    checkDue();
    const interval = window.setInterval(checkDue, 20000);
    return () => window.clearInterval(interval);
  }, [ready, memos, settings.soundEnabled, settings.hapticsEnabled]);

  const currentTheme = APP_THEMES[normalizeThemeId(settings.theme)];
  const activeWorld: AnimeWorldId = normalizeAnimeWorld(
    settings.animeWorld,
    currentTheme.id
  );
  const worldMeta = ANIME_WORLDS[activeWorld];

  const audioMode: MusicAudioMode = settings.musicAudioMode ?? 'original';
  const loopSingle = Boolean(settings.musicLoopSingle);

  const selectedTrackId: MusicTrackId = useMemo(() => {
    const saved = settings.selectedTrackByWorld?.[activeWorld];
    if (saved === 'custom-audio' && settings.customAudioDataUrl) {
      return 'custom-audio';
    }
    if (saved && saved !== 'custom-audio' && saved in MUSIC_TRACKS) {
      return saved;
    }
    return activeWorld === 'k-on' ? 'kon-fuwa' : 'clannad-dango';
  }, [
    settings.selectedTrackByWorld,
    settings.customAudioDataUrl,
    activeWorld,
  ]);

  const playTrackWithContinuation = useCallback(
    (
      trackId: MusicTrackId,
      modeOverride?: MusicAudioMode,
      forceRestart = false,
      customDataOverride?: string
    ) => {
      const effectiveMode = modeOverride ?? audioMode;
      const customUrl = customDataOverride ?? settings.customAudioDataUrl;

      const handleNaturalEnd = () => {
        if (effectiveMode === 'musicbox') {
          setMusicBoxPlaying(false);
          return;
        }
        if (loopSingle) {
          playTrackWithContinuation(trackId, effectiveMode, true, customUrl);
          return;
        }
        // Auto-advance to next track in the current anime world playlist!
        const list: BuiltinTrackId[] = TRACKS_BY_WORLD[activeWorld];
        const idx =
          trackId !== 'custom-audio' ? list.indexOf(trackId) : -1;
        const nextTrack: BuiltinTrackId =
          idx >= 0 ? list[(idx + 1) % list.length] : list[0];
        setSettings((prev) => {
          const next: UserSettings = {
            ...prev,
            selectedTrackByWorld: {
              ...(prev.selectedTrackByWorld ?? {}),
              [activeWorld]: nextTrack,
            },
          };
          void saveSettings(next);
          return next;
        });
        playTrackWithContinuation(nextTrack, effectiveMode, true, customUrl);
      };

      const started = playSelectedMusicTrack(trackId, {
        mode: effectiveMode,
        customAudioDataUrl: customUrl,
        onEnded: handleNaturalEnd,
        forceRestart,
      });
      setMusicBoxPlaying(started);
      return started;
    },
    [
      audioMode,
      settings.customAudioDataUrl,
      loopSingle,
      activeWorld,
    ]
  );

  const handleToggleMusicBox = useCallback(() => {
    const started = playTrackWithContinuation(selectedTrackId);
    if (started) {
      const title =
        selectedTrackId === 'custom-audio'
          ? settings.customAudioName || '本地原曲'
          : MUSIC_TRACKS[selectedTrackId]?.title ?? worldMeta.musicButtonLabel;
      const suffix = audioMode === 'musicbox' ? '（八音盒版）' : '（原版原曲）';
      showToast(`正在播放《${title}》${suffix} ♪`);
    }
  }, [
    playTrackWithContinuation,
    selectedTrackId,
    settings.customAudioName,
    worldMeta.musicButtonLabel,
    audioMode,
    showToast,
  ]);

  const handleSelectTrack = useCallback(
    (trackId: MusicTrackId, autoPlay: boolean) => {
      setSettings((prev) => {
        const next: UserSettings = {
          ...prev,
          selectedTrackByWorld: {
            ...(prev.selectedTrackByWorld ?? {}),
            [activeWorld]: trackId,
          },
        };
        void saveSettings(next);
        return next;
      });

      if (autoPlay) {
        const started = playTrackWithContinuation(trackId, undefined, true);
        const title =
          trackId === 'custom-audio'
            ? settings.customAudioName || '本地原曲'
            : MUSIC_TRACKS[trackId]?.shortTitle ?? '';
        if (started && title) {
          showToast(`已切换播放：《${title}》 🎵`);
        }
      }
    },
    [
      activeWorld,
      playTrackWithContinuation,
      settings.customAudioName,
      showToast,
    ]
  );

  const handleStepTrack = useCallback(
    (dir: -1 | 1) => {
      const allTracks: BuiltinTrackId[] =
        selectedTrackId !== 'custom-audio' &&
        MUSIC_TRACKS[selectedTrackId]?.world !== activeWorld
          ? [...TRACKS_BY_WORLD['k-on'], ...TRACKS_BY_WORLD.clannad]
          : TRACKS_BY_WORLD[activeWorld];
      const curIdx =
        selectedTrackId !== 'custom-audio'
          ? allTracks.indexOf(selectedTrackId)
          : 0;
      const nextIdx =
        (Math.max(0, curIdx) + dir + allTracks.length) % allTracks.length;
      handleSelectTrack(allTracks[nextIdx], true);
    },
    [selectedTrackId, activeWorld, handleSelectTrack]
  );

  const handleChangeAudioMode = useCallback(
    (nextMode: MusicAudioMode) => {
      if (nextMode === audioMode) return;
      setSettings((prev) => {
        const next = { ...prev, musicAudioMode: nextMode };
        void saveSettings(next);
        return next;
      });
      if (musicBoxPlaying) {
        playTrackWithContinuation(selectedTrackId, nextMode, true);
      }
      showToast(
        nextMode === 'original'
          ? '已切换为「🎤 原版人声原曲」模式'
          : '已切换为「🎐 八音盒轻音」模式'
      );
    },
    [
      audioMode,
      musicBoxPlaying,
      playTrackWithContinuation,
      selectedTrackId,
      showToast,
    ]
  );

  const handleToggleLoopSingle = useCallback(() => {
    setSettings((prev) => {
      const next = { ...prev, musicLoopSingle: !prev.musicLoopSingle };
      void saveSettings(next);
      showToast(next.musicLoopSingle ? '已开启单曲循环 🔂' : '已开启列表顺序连播 🔁');
      return next;
    });
  }, [showToast]);

  const handleUploadCustomAudio = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result as string;
        const cleanName = file.name.replace(/\.[^.]+$/, '');
        setSettings((prev) => {
          const next: UserSettings = {
            ...prev,
            customAudioName: cleanName,
            customAudioDataUrl: dataUrl,
            selectedTrackByWorld: {
              ...(prev.selectedTrackByWorld ?? {}),
              [activeWorld]: 'custom-audio',
            },
          };
          void saveSettings(next);
          return next;
        });
        playTrackWithContinuation('custom-audio', 'original', true, dataUrl);
        showToast(`已导入并播放《${cleanName}》 🎧`);
      };
      reader.onerror = () => {
        showToast('音频文件读取失败，请换一个文件试试');
      };
      reader.readAsDataURL(file);
    },
    [activeWorld, playTrackWithContinuation, showToast]
  );

  const handleRemoveCustomAudio = useCallback(() => {
    stopDangoMusicBox();
    setMusicBoxPlaying(false);
    const fallback: MusicTrackId =
      activeWorld === 'k-on' ? 'kon-fuwa' : 'clannad-dango';
    setSettings((prev) => {
      const next: UserSettings = {
        ...prev,
        customAudioName: undefined,
        customAudioDataUrl: undefined,
        selectedTrackByWorld: {
          ...(prev.selectedTrackByWorld ?? {}),
          clannad:
            prev.selectedTrackByWorld?.clannad === 'custom-audio'
              ? 'clannad-dango'
              : prev.selectedTrackByWorld?.clannad ?? 'clannad-dango',
          'k-on':
            prev.selectedTrackByWorld?.['k-on'] === 'custom-audio'
              ? 'kon-fuwa'
              : prev.selectedTrackByWorld?.['k-on'] ?? 'kon-fuwa',
        },
      };
      void saveSettings(next);
      return next;
    });
    showToast(`已切回默认曲目《${MUSIC_TRACKS[fallback].shortTitle}》`);
  }, [activeWorld, showToast]);

  const handleSwitchAnimeWorld = useCallback(
    (nextWorld: AnimeWorldId) => {
      if (nextWorld === activeWorld) return;
      stopDangoMusicBox();
      setMusicBoxPlaying(false);

      setSettings((prev) => {
        const rememberedTheme =
          prev.lastThemeByWorld?.[nextWorld] ??
          ANIME_WORLDS[nextWorld].defaultTheme;
        const validTheme =
          APP_THEMES[rememberedTheme]?.world === nextWorld
            ? rememberedTheme
            : ANIME_WORLDS[nextWorld].defaultTheme;
        const next: UserSettings = {
          ...prev,
          animeWorld: nextWorld,
          theme: validTheme,
          lastThemeByWorld: {
            ...(prev.lastThemeByWorld ?? {}),
            [activeWorld]: currentTheme.id,
            [nextWorld]: validTheme,
          },
        };
        void saveSettings(next);
        return next;
      });

      playCuteSound('celebrate', settings.soundEnabled, nextWorld);
      void triggerHaptic(settings.hapticsEnabled, 'light');
      showToast(
        `已切换至「${ANIME_WORLDS[nextWorld].name}」主题（备忘录内容保持不变）`
      );
    },
    [
      activeWorld,
      currentTheme.id,
      settings.soundEnabled,
      settings.hapticsEnabled,
      showToast,
    ]
  );

  const handleSelectTheme = useCallback(
    (themeId: AppThemeId) => {
      const targetPalette = APP_THEMES[themeId];
      if (!targetPalette) return;
      setSettings((prev) => {
        const next: UserSettings = {
          ...prev,
          animeWorld: targetPalette.world,
          theme: themeId,
          lastThemeByWorld: {
            ...(prev.lastThemeByWorld ?? {}),
            [targetPalette.world]: themeId,
          },
        };
        void saveSettings(next);
        return next;
      });
      playCuteSound('pop', settings.soundEnabled, targetPalette.world);
      void triggerHaptic(settings.hapticsEnabled, 'light');
    },
    [settings.soundEnabled, settings.hapticsEnabled]
  );

  const handleRestoreClannadSamples = useCallback(() => {
    const seeds = createSeedMemos();
    setMemos((prev) => {
      const existingIds = new Set(prev.map((m) => m.id));
      const freshSeeds = seeds.filter((s) => !existingIds.has(s.id));
      const restored = prev.map((m) =>
        m.id.startsWith('seed-clannad-') ||
        m.id === 'seed-drama-club' ||
        m.id === 'seed-bakery' ||
        m.id === 'seed-light-orbs'
          ? { ...m, deletedAt: undefined }
          : m
      );
      const next = [...freshSeeds, ...restored];
      void saveMemos(next);
      return next;
    });
    playCuteSound('celebrate', settings.soundEnabled);
    showToast('古河渚与演剧部的示例便签已放入手账本 🌸');
  }, [settings.soundEnabled, showToast]);

  const updateSettings = useCallback(
    (patch: Partial<UserSettings>) => {
      setSettings((prev) => {
        const next = { ...prev, ...patch };
        void saveSettings(next);
        return next;
      });
      playCuteSound('pop', settings.soundEnabled);
      void triggerHaptic(settings.hapticsEnabled, 'light');
    },
    [settings.soundEnabled, settings.hapticsEnabled]
  );

  const createDraftMemo = useCallback(
    (options?: {
      categoryId?: string;
      withChecklist?: boolean;
      dateKey?: string;
      openDoodle?: boolean;
    }) => {
      const nowIso = new Date().toISOString();
      const paperColor =
        RANDOM_PAPERS[Math.floor(Math.random() * RANDOM_PAPERS.length)];
      const washiTape =
        RANDOM_TAPES[Math.floor(Math.random() * RANDOM_TAPES.length)];
      let reminderAt: string | undefined;
      if (options?.dateKey) {
        const [y, m, d] = options.dateKey.split('-').map(Number);
        const dt = new Date(y, m - 1, d, 9, 0, 0);
        reminderAt = dt.toISOString();
      }
      const fresh: Memo = {
        id: generateId('memo'),
        title: '',
        content: '',
        checklist: options?.withChecklist
          ? [{ id: generateId('chk'), text: '', done: false }]
          : [],
        categoryId: options?.categoryId ?? 'daily',
        tags: [],
        paperColor,
        paperPattern: 'dots',
        washiTape,
        stickerId: 'mochi',
        reminderAt,
        pinned: false,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      playCuteSound('pop', settings.soundEnabled);
      void triggerHaptic(settings.hapticsEnabled, 'light');
      setEditingMemo({
        memo: fresh,
        isNew: true,
        openDoodleOnMount: Boolean(options?.openDoodle),
      });
    },
    [settings.soundEnabled, settings.hapticsEnabled]
  );

  const handleSaveMemo = useCallback(
    (updated: Memo, silent = false) => {
      const cleanedChecklist = updated.checklist.filter(
        (item) => item.text.trim().length > 0
      );
      const finalMemo: Memo = {
        ...updated,
        checklist: cleanedChecklist,
      };

      setMemos((prev) => {
        const exists = prev.some((m) => m.id === finalMemo.id);
        const next = exists
          ? prev.map((m) => (m.id === finalMemo.id ? finalMemo : m))
          : [finalMemo, ...prev];
        void saveMemos(next);
        return next;
      });

      if (finalMemo.reminderAt) {
        void scheduleNativeReminder(
          finalMemo.id,
          finalMemo.title,
          finalMemo.content,
          finalMemo.reminderAt
        );
      } else {
        void cancelNativeReminder(finalMemo.id);
      }

      if (!silent) {
        playCuteSound('save', settings.soundEnabled);
        void triggerHaptic(settings.hapticsEnabled, 'light');
        showToast('小备忘已经稳稳收进团子口袋啦 🍡');
      }
    },
    [settings.soundEnabled, settings.hapticsEnabled, showToast]
  );

  const handleTogglePin = useCallback(
    (memoId: string) => {
      setMemos((prev) => {
        const next = prev.map((m) =>
          m.id === memoId ? { ...m, pinned: !m.pinned } : m
        );
        void saveMemos(next);
        const target = next.find((m) => m.id === memoId);
        if (target) {
          showToast(target.pinned ? '已置顶到最前面 📌' : '已取消置顶');
        }
        return next;
      });
      playCuteSound('pop', settings.soundEnabled);
      void triggerHaptic(settings.hapticsEnabled, 'light');
    },
    [settings.soundEnabled, settings.hapticsEnabled, showToast]
  );

  const handleSoftDelete = useCallback(
    (memoId: string) => {
      setMemos((prev) => {
        const next = prev.map((m) =>
          m.id === memoId
            ? { ...m, deletedAt: new Date().toISOString(), pinned: false }
            : m
        );
        void saveMemos(next);
        return next;
      });
      void cancelNativeReminder(memoId);
      playCuteSound('delete', settings.soundEnabled);
      void triggerHaptic(settings.hapticsEnabled, 'medium');
      showToast('已移入回收站，可在「我的」里找回哦 🗑️');
    },
    [settings.soundEnabled, settings.hapticsEnabled, showToast]
  );

  const handleRestoreMemo = useCallback(
    (memoId: string) => {
      setMemos((prev) => {
        const next = prev.map((m) =>
          m.id === memoId ? { ...m, deletedAt: undefined } : m
        );
        void saveMemos(next);
        return next;
      });
      playCuteSound('save', settings.soundEnabled);
      showToast('备忘录已经完好恢复啦 ✨');
    },
    [settings.soundEnabled, showToast]
  );

  const handlePermanentDelete = useCallback(
    (memoId: string) => {
      setMemos((prev) => {
        const next = prev.filter((m) => m.id !== memoId);
        void saveMemos(next);
        return next;
      });
      playCuteSound('delete', settings.soundEnabled);
      showToast('已彻底清除这条备忘录');
    },
    [settings.soundEnabled, showToast]
  );

  const handleEmptyTrash = useCallback(() => {
    setMemos((prev) => {
      const next = prev.filter((m) => !m.deletedAt);
      void saveMemos(next);
      return next;
    });
    playCuteSound('delete', settings.soundEnabled);
    showToast('回收站已清空 ✨');
  }, [settings.soundEnabled, showToast]);

  const handleToggleCheckItem = useCallback(
    (memoId: string, itemId: string) => {
      let becameDone = false;
      let allDoneNow = false;
      setMemos((prev) => {
        const next = prev.map((m) => {
          if (m.id !== memoId) return m;
          const updatedChecklist = m.checklist.map((item) => {
            if (item.id !== itemId) return item;
            becameDone = !item.done;
            return { ...item, done: !item.done };
          });
          allDoneNow =
            updatedChecklist.length > 0 &&
            updatedChecklist.every((item) => item.done);
          return {
            ...m,
            checklist: updatedChecklist,
            updatedAt: new Date().toISOString(),
          };
        });
        void saveMemos(next);
        return next;
      });

      if (allDoneNow && becameDone) {
        playCuteSound('celebrate', settings.soundEnabled);
        void triggerHaptic(settings.hapticsEnabled, 'medium');
        showToast('哇！这份清单全部完成啦 🎉');
      } else {
        playCuteSound(becameDone ? 'check' : 'pop', settings.soundEnabled);
        void triggerHaptic(settings.hapticsEnabled, 'light');
      }
    },
    [settings.soundEnabled, settings.hapticsEnabled, showToast]
  );

  const handleQuickAddTodo = useCallback(
    (text: string) => {
      const nowIso = new Date().toISOString();
      const newItem = { id: generateId('chk'), text, done: false };
      setMemos((prev) => {
        const existingQuick = prev.find(
          (m) => !m.deletedAt && m.title === '今日小待办'
        );
        let next: Memo[];
        if (existingQuick) {
          next = prev.map((m) =>
            m.id === existingQuick.id
              ? {
                  ...m,
                  checklist: [...m.checklist, newItem],
                  updatedAt: nowIso,
                }
              : m
          );
        } else {
          const fresh: Memo = {
            id: generateId('memo'),
            title: '今日小待办',
            content: '一条条划掉它们，成就感满满！',
            checklist: [newItem],
            categoryId: 'todo',
            tags: ['今日计划'],
            paperColor: 'butter',
            paperPattern: 'dots',
            washiTape: 'star-candy',
            stickerId: 'star',
            pinned: false,
            createdAt: nowIso,
            updatedAt: nowIso,
          };
          next = [fresh, ...prev];
        }
        void saveMemos(next);
        return next;
      });
      playCuteSound('check', settings.soundEnabled);
      void triggerHaptic(settings.hapticsEnabled, 'light');
      showToast('已加入今日待办清单 ✅');
    },
    [settings.soundEnabled, settings.hapticsEnabled, showToast]
  );

  const handleAddCategory = useCallback(
    (name: string, sticker: StickerId) => {
      const newCat: MemoCategory = {
        id: generateId('cat'),
        name,
        sticker,
        color: '#FF8FAB',
      };
      setCategories((prev) => {
        const next = [...prev, newCat];
        void saveCategories(next);
        return next;
      });
      playCuteSound('save', settings.soundEnabled);
      showToast(`小本本「${name}」建好啦 📔`);
    },
    [settings.soundEnabled, showToast]
  );

  const handleExportBackup = useCallback(() => {
    const payload = createBackupPayload(memos, categories, settings);
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateTag = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `mochi-memo-backup-${dateTag}.json`;
    a.click();
    URL.revokeObjectURL(url);
    playCuteSound('save', settings.soundEnabled);
    showToast('备份文件已导出 💾');
  }, [memos, categories, settings, showToast]);

  const handleImportBackup = useCallback(
    async (file: File) => {
      try {
        const text = await file.text();
        const parsed = parseBackupPayload(text);
        setMemos(parsed.memos);
        setCategories(parsed.categories);
        setSettings(parsed.settings);
        await Promise.all([
          saveMemos(parsed.memos),
          saveCategories(parsed.categories),
          saveSettings(parsed.settings),
        ]);
        playCuteSound('celebrate', settings.soundEnabled);
        showToast(`成功恢复了 ${parsed.memos.length} 条备忘录 🎉`);
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : '导入失败，请检查 JSON 备份文件'
        );
      }
    },
    [settings.soundEnabled, showToast]
  );

  const handleInstallPwa = useCallback(async () => {
    if (!installPromptEvent) return;
    await installPromptEvent.prompt();
    const res = await installPromptEvent.userChoice;
    if (res.outcome === 'accepted') {
      showToast('团子备忘录已添加到手机桌面啦 🎉');
      setInstallPromptEvent(null);
    }
  }, [installPromptEvent, showToast]);

  const activeMemos = useMemo(() => memos.filter((m) => !m.deletedAt), [memos]);
  const trashedMemos = useMemo(() => memos.filter((m) => Boolean(m.deletedAt)), [memos]);
  const pendingTodoCount = useMemo(
    () =>
      activeMemos.reduce(
        (sum, m) => sum + m.checklist.filter((c) => !c.done).length,
        0
      ),
    [activeMemos]
  );

  if (!ready) {
    return (
      <div className="mochi-notebook-bg flex h-full w-full flex-col items-center justify-center gap-3">
        <KawaiiMascot mood="happy" size={88} />
        <p className="text-sm font-extrabold text-[var(--mm-ink)]">
          小团子正在整理手账本...
        </p>
      </div>
    );
  }

  const appShell = (
    <div
      className={`mochi-notebook-bg relative flex h-full w-full flex-col overflow-hidden ${
        settings.desktopPhoneFrame
          ? 'sm:h-[836px] sm:max-h-[94dvh] sm:w-[408px] sm:rounded-[44px] sm:border-[8px] sm:shadow-2xl'
          : 'sm:mx-auto sm:max-w-[540px] sm:border-x-2'
      }`}
      style={{
        borderColor: settings.desktopPhoneFrame
          ? currentTheme.isDark
            ? '#3B324D'
            : '#FFFFFF'
          : 'var(--mm-border)',
      }}
    >
      {/* Falling Sakura Petals / Light Orbs / K-ON Music Notes */}
      <SakuraAmbience
        enabled={settings.showSakuraambience !== false}
        isDark={currentTheme.isDark}
        world={activeWorld}
      />

      {/* Cute Top Status Notch Accent in Desktop Frame Mode */}
      {settings.desktopPhoneFrame && (
        <div className="hidden shrink-0 items-center justify-between px-6 pb-1 pt-2.5 text-[11px] font-extrabold text-[var(--mm-ink-muted)] sm:flex">
          <span>{worldMeta.statusTitle}</span>
          <span
            className="h-4 w-20 rounded-full"
            style={{
              backgroundColor: currentTheme.isDark
                ? 'rgba(255,255,255,0.08)'
                : 'rgba(92,67,59,0.08)',
            }}
          />
          <span>100% {worldMeta.badgeEmoji}</span>
        </div>
      )}

      {/* Main Scrollable Viewport */}
      <main
        ref={mainScrollRef}
        className="soft-scroll safe-top flex-1 overflow-y-auto"
      >
        {activeTab === 'home' && (
          <HomeView
            memos={memos}
            categories={categories}
            settings={settings}
            isDark={currentTheme.isDark}
            selectedTrackId={selectedTrackId}
            musicBoxPlaying={musicBoxPlaying}
            onToggleMusicBox={handleToggleMusicBox}
            onOpenJukebox={() => setShowJukebox(true)}
            onSwitchWorld={handleSwitchAnimeWorld}
            onOpenMemo={(m) => {
              playCuteSound('pop', settings.soundEnabled);
              setEditingMemo({ memo: m, isNew: false });
            }}
            onCreateMemo={(categoryId) => createDraftMemo({ categoryId })}
            onTogglePin={handleTogglePin}
            onDeleteMemo={handleSoftDelete}
            onToggleCheckItem={handleToggleCheckItem}
            onToggleViewMode={() =>
              updateSettings({
                viewMode: settings.viewMode === 'masonry' ? 'list' : 'masonry',
              })
            }
            onAddCategory={handleAddCategory}
            onPokeMascot={() => {
              playCuteSound(
                'squish',
                settings.soundEnabled,
                activeWorld,
                selectedTrackId
              );
              void triggerHaptic(settings.hapticsEnabled, 'light');
            }}
          />
        )}

        {activeTab === 'calendar' && (
          <CalendarView
            memos={memos}
            categories={categories}
            isDark={currentTheme.isDark}
            showWashiTape={settings.showWashiTape}
            fontSize={settings.fontSize}
            onOpenMemo={(m) => setEditingMemo({ memo: m, isNew: false })}
            onCreateMemoForDate={(dateKey) => createDraftMemo({ dateKey })}
            onTogglePin={handleTogglePin}
            onDeleteMemo={handleSoftDelete}
            onToggleCheckItem={handleToggleCheckItem}
          />
        )}

        {activeTab === 'todo' && (
          <TodoHubView
            memos={memos}
            onToggleCheckItem={handleToggleCheckItem}
            onQuickAddTodo={handleQuickAddTodo}
            onOpenMemo={(m) => setEditingMemo({ memo: m, isNew: false })}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            activeCount={activeMemos.length}
            trashedMemos={trashedMemos}
            canInstallPwa={Boolean(installPromptEvent)}
            onUpdateSettings={updateSettings}
            onSwitchWorld={handleSwitchAnimeWorld}
            onSelectTheme={handleSelectTheme}
            onRestoreMemo={handleRestoreMemo}
            onPermanentDelete={handlePermanentDelete}
            onEmptyTrash={handleEmptyTrash}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
            onInstallPwa={handleInstallPwa}
            onRestoreClannadSamples={handleRestoreClannadSamples}
          />
        )}
      </main>

      {/* Floating Bottom Dock */}
      <BottomNav
        activeTab={activeTab}
        pendingTodoCount={pendingTodoCount}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          playCuteSound('pop', settings.soundEnabled);
          void triggerHaptic(settings.hapticsEnabled, 'light');
        }}
        onQuickCreate={(mode) => {
          if (mode === 'checklist') {
            createDraftMemo({ categoryId: 'todo', withChecklist: true });
          } else if (mode === 'doodle') {
            createDraftMemo({ openDoodle: true });
          } else {
            createDraftMemo();
          }
        }}
      />

      {/* Fullscreen Cute Memo Editor Sheet */}
      {editingMemo && (
        <MemoEditorSheet
          memo={editingMemo.memo}
          isNew={editingMemo.isNew}
          openDoodleOnMount={editingMemo.openDoodleOnMount}
          categories={categories}
          isDark={currentTheme.isDark}
          fontSize={settings.fontSize}
          onSave={handleSaveMemo}
          onDelete={handleSoftDelete}
          onClose={() => setEditingMemo(null)}
          onShowToast={showToast}
        />
      )}

      {/* Anime Jukebox Modal */}
      {showJukebox && (
        <MusicJukeboxModal
          activeWorld={activeWorld}
          selectedTrackId={selectedTrackId}
          audioMode={audioMode}
          loopSingle={loopSingle}
          isPlaying={musicBoxPlaying}
          customAudioName={settings.customAudioName}
          hasCustomAudio={Boolean(settings.customAudioDataUrl)}
          onSelectTrack={handleSelectTrack}
          onChangeAudioMode={handleChangeAudioMode}
          onToggleLoopSingle={handleToggleLoopSingle}
          onStepTrack={handleStepTrack}
          onTogglePlay={handleToggleMusicBox}
          onUploadCustomAudio={handleUploadCustomAudio}
          onRemoveCustomAudio={handleRemoveCustomAudio}
          onClose={() => setShowJukebox(false)}
        />
      )}

      {/* Due Reminder Floating Banner */}
      {dueReminderMemo && (
        <div
          className="animate-pop-in absolute inset-x-3 top-4 z-50 flex items-center gap-3 rounded-[24px] border-2 p-3 shadow-xl"
          style={{
            backgroundColor: currentTheme.isDark
              ? PAPER_STYLES.strawberry.darkBg
              : '#FFF0F5',
            borderColor: 'var(--mm-accent)',
          }}
          role="alert"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--mm-accent)] text-[var(--mm-accent-text)]">
            <Bell className="h-5 w-5" />
          </span>
          <div
            onClick={() => {
              setEditingMemo({ memo: dueReminderMemo, isNew: false });
              setDueReminderMemo(null);
            }}
            className="min-w-0 flex-1 cursor-pointer"
          >
            <p className="text-xs font-extrabold text-[var(--mm-accent-dark)]">
              🍡 团子定时提醒到啦！
            </p>
            <p className="truncate text-sm font-extrabold text-[var(--mm-ink)]">
              {dueReminderMemo.title || dueReminderMemo.content || '点击查看备忘录'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDueReminderMemo(null)}
            aria-label="关闭提醒"
            className="rounded-full p-1 text-[var(--mm-ink-muted)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Floating Cute Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-pop-in pointer-events-none absolute left-1/2 top-14 z-50 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[var(--mm-border)] bg-[var(--mm-surface)] px-4 py-2 text-xs font-extrabold text-[var(--mm-ink)] shadow-lg"
        >
          <Sparkles className="h-3.5 w-3.5 text-[var(--mm-accent)]" />
          {toast}
        </div>
      )}
    </div>
  );

  return (
    <AnimeWorldContext.Provider value={activeWorld}>
      <div
        className="relative flex h-dvh w-full items-center justify-center overflow-hidden"
        style={{
          background: settings.desktopPhoneFrame
            ? currentTheme.outerBg
            : currentTheme.bg,
        }}
      >
        {/* Desktop subtle ambient toggle */}
        <button
          type="button"
          onClick={() =>
            updateSettings({ desktopPhoneFrame: !settings.desktopPhoneFrame })
          }
          className="mochi-btn fixed right-4 top-4 z-10 hidden items-center gap-1.5 rounded-full border-2 border-[var(--mm-border)] bg-[var(--mm-surface)]/90 px-3.5 py-1.5 text-xs font-extrabold text-[var(--mm-ink)] shadow-sm backdrop-blur-xs sm:flex"
        >
          <MonitorSmartphone className="h-3.5 w-3.5 text-[var(--mm-accent)]" />
          {settings.desktopPhoneFrame ? '切为宽屏' : '手机外框'}
        </button>

        {appShell}
      </div>
    </AnimeWorldContext.Provider>
  );
}

export default App;
