import {
  DEFAULT_CATEGORIES,
  DEFAULT_SETTINGS,
  createSeedMemos,
  normalizeAnimeWorld,
  normalizeThemeId,
} from '../constants/themes';
import type {
  AppBackupPayload,
  Memo,
  MemoCategory,
  UserSettings,
} from '../types/memo';

const DB_NAME = 'MochiMemoDB';
const DB_VERSION = 1;
const STORE_NAME = 'kv';

const LS_KEYS = {
  memos: 'clannad_dango_memos_v2',
  categories: 'clannad_dango_categories_v2',
  settings: 'clannad_dango_settings_v2',
  initialized: 'clannad_dango_initialized_v2',
  legacyMemosV1: 'mochi_memo_memos_v1',
};

function hasIndexedDB(): boolean {
  try {
    return typeof indexedDB !== 'undefined' && indexedDB !== null;
  } catch {
    return false;
  }
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet<T>(key: string): Promise<T | null> {
  if (!hasIndexedDB()) return null;
  try {
    const db = await openDB();
    return await new Promise<T | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => resolve((req.result as T) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

async function idbSet<T>(key: string, value: T): Promise<void> {
  if (!hasIndexedDB()) return;
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(value, key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // Graceful fallback to localStorage handled by callers
  }
}

function lsGet<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function lsSet<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Quota exceeded on large attachments; IndexedDB keeps full state
  }
}

export interface PersistedAppState {
  memos: Memo[];
  categories: MemoCategory[];
  settings: UserSettings;
}

export async function loadAppState(): Promise<PersistedAppState> {
  const [idbInit, idbMemos, idbCategories, idbSettings, legacyIdbMemos] =
    await Promise.all([
      idbGet<boolean>(LS_KEYS.initialized),
      idbGet<Memo[]>(LS_KEYS.memos),
      idbGet<MemoCategory[]>(LS_KEYS.categories),
      idbGet<UserSettings>(LS_KEYS.settings),
      idbGet<Memo[]>(LS_KEYS.legacyMemosV1),
    ]);

  const lsInit = lsGet<boolean>(LS_KEYS.initialized);
  const initialized = Boolean(idbInit || lsInit);

  const storedMemos = idbMemos ?? lsGet<Memo[]>(LS_KEYS.memos);
  const storedCategories =
    idbCategories ?? lsGet<MemoCategory[]>(LS_KEYS.categories);
  const storedSettings = idbSettings ?? lsGet<UserSettings>(LS_KEYS.settings);

  if (!initialized && !storedMemos) {
    // Preserve any non-seed user memos from v1 while upgrading sample memos to CLANNAD
    const legacyMemos =
      legacyIdbMemos ?? lsGet<Memo[]>(LS_KEYS.legacyMemosV1) ?? [];
    const customUserMemos = Array.isArray(legacyMemos)
      ? legacyMemos.filter((m) => m && typeof m.id === 'string' && !m.id.startsWith('seed-'))
      : [];
    const seed = [...createSeedMemos(), ...customUserMemos];
    await Promise.all([
      saveMemos(seed),
      saveCategories(DEFAULT_CATEGORIES),
      saveSettings(DEFAULT_SETTINGS),
      idbSet(LS_KEYS.initialized, true),
    ]);
    lsSet(LS_KEYS.initialized, true);
    return {
      memos: seed,
      categories: DEFAULT_CATEGORIES,
      settings: DEFAULT_SETTINGS,
    };
  }

  const normalizedTheme = normalizeThemeId(storedSettings?.theme);
  const normalizedWorld = normalizeAnimeWorld(
    storedSettings?.animeWorld,
    normalizedTheme
  );
  const normalizedSettings: UserSettings = {
    ...DEFAULT_SETTINGS,
    ...(storedSettings ?? {}),
    theme: normalizedTheme,
    animeWorld: normalizedWorld,
  };

  return {
    memos: Array.isArray(storedMemos) ? storedMemos : [],
    categories:
      Array.isArray(storedCategories) && storedCategories.length > 0
        ? storedCategories
        : DEFAULT_CATEGORIES,
    settings: normalizedSettings,
  };
}

export async function saveMemos(memos: Memo[]): Promise<void> {
  lsSet(LS_KEYS.memos, memos);
  lsSet(LS_KEYS.initialized, true);
  await Promise.all([
    idbSet(LS_KEYS.memos, memos),
    idbSet(LS_KEYS.initialized, true),
  ]);
}

export async function saveCategories(categories: MemoCategory[]): Promise<void> {
  lsSet(LS_KEYS.categories, categories);
  await idbSet(LS_KEYS.categories, categories);
}

export async function saveSettings(settings: UserSettings): Promise<void> {
  lsSet(LS_KEYS.settings, settings);
  await idbSet(LS_KEYS.settings, settings);
}

export function createBackupPayload(
  memos: Memo[],
  categories: MemoCategory[],
  settings: UserSettings
): AppBackupPayload {
  return {
    version: 2,
    exportedAt: new Date().toISOString(),
    appName: '团子大家族备忘录 · CLANNAD Edition',
    memos,
    categories,
    settings,
  };
}

export function parseBackupPayload(jsonText: string): AppBackupPayload {
  const data = JSON.parse(jsonText) as Partial<AppBackupPayload>;
  if (!data || !Array.isArray(data.memos)) {
    throw new Error('备份文件格式不对哦，找不到备忘录数据');
  }
  const normalizedMemos: Memo[] = data.memos
    .filter((m): m is Memo => Boolean(m && typeof m.id === 'string'))
    .map((m) => ({
      id: m.id,
      title: typeof m.title === 'string' ? m.title : '',
      content: typeof m.content === 'string' ? m.content : '',
      checklist: Array.isArray(m.checklist) ? m.checklist : [],
      categoryId: typeof m.categoryId === 'string' ? m.categoryId : 'daily',
      tags: Array.isArray(m.tags) ? m.tags : [],
      paperColor: m.paperColor ?? 'cream',
      paperPattern: m.paperPattern ?? 'plain',
      washiTape: m.washiTape ?? 'none',
      stickerId: m.stickerId ?? 'mochi',
      doodleDataUrl: m.doodleDataUrl,
      imageDataUrl: m.imageDataUrl,
      reminderAt: m.reminderAt,
      reminderNotified: m.reminderNotified,
      pinned: Boolean(m.pinned),
      deletedAt: m.deletedAt,
      createdAt: m.createdAt ?? new Date().toISOString(),
      updatedAt: m.updatedAt ?? new Date().toISOString(),
    }));

  return {
    version: typeof data.version === 'number' ? data.version : 2,
    exportedAt: data.exportedAt ?? new Date().toISOString(),
    appName: data.appName ?? '团子大家族备忘录 · CLANNAD Edition',
    memos: normalizedMemos,
    categories:
      Array.isArray(data.categories) && data.categories.length > 0
        ? data.categories
        : DEFAULT_CATEGORIES,
    settings: {
      ...DEFAULT_SETTINGS,
      ...(data.settings ?? {}),
      theme: normalizeThemeId(data.settings?.theme),
      animeWorld: normalizeAnimeWorld(
        data.settings?.animeWorld,
        normalizeThemeId(data.settings?.theme)
      ),
    },
  };
}

export function memoToMarkdown(memo: Memo, categoryName?: string): string {
  const lines: string[] = [];
  lines.push(`# ${memo.title || '无标题备忘'}`);
  const meta: string[] = [];
  if (categoryName) meta.push(`分类：${categoryName}`);
  if (memo.tags.length > 0) meta.push(`标签：${memo.tags.map((t) => `#${t}`).join(' ')}`);
  if (memo.reminderAt) meta.push(`提醒：${new Date(memo.reminderAt).toLocaleString('zh-CN')}`);
  if (meta.length > 0) {
    lines.push('', `> ${meta.join(' · ')}`);
  }
  if (memo.content.trim()) {
    lines.push('', memo.content.trim());
  }
  if (memo.checklist.length > 0) {
    lines.push('', '## 待办清单');
    for (const item of memo.checklist) {
      lines.push(`- [${item.done ? 'x' : ' '}] ${item.text}`);
    }
  }
  return lines.join('\n');
}

export function generateId(prefix = 'm'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 12)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}
