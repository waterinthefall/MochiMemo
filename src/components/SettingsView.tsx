import React, { useRef, useState } from 'react';
import {
  Check,
  Download,
  MonitorSmartphone,
  RotateCcw,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ANIME_WORLDS,
  APP_THEMES,
  STICKER_LIST_BY_WORLD,
} from '../constants/themes';
import type {
  AnimeWorldId,
  AppThemeId,
  FontSizeOption,
  Memo,
  StickerId,
  UserSettings,
} from '../types/memo';
import { formatShortRelative } from '../utils/dateUtils';
import { KawaiiSticker } from './icons/KawaiiStickers';

interface SettingsViewProps {
  settings: UserSettings;
  activeCount: number;
  trashedMemos: Memo[];
  canInstallPwa: boolean;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onSwitchWorld: (world: AnimeWorldId) => void;
  onSelectTheme: (themeId: AppThemeId) => void;
  onRestoreMemo: (memoId: string) => void;
  onPermanentDelete: (memoId: string) => void;
  onEmptyTrash: () => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
  onInstallPwa: () => void;
  onRestoreClannadSamples: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  activeCount,
  trashedMemos,
  canInstallPwa,
  onUpdateSettings,
  onSwitchWorld,
  onSelectTheme,
  onRestoreMemo,
  onPermanentDelete,
  onEmptyTrash,
  onExportBackup,
  onImportBackup,
  onInstallPwa,
  onRestoreClannadSamples,
}) => {
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(settings.nickname);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [showTrash, setShowTrash] = useState(false);
  const [showInstallGuide, setShowInstallGuide] = useState(false);
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const worldMeta = ANIME_WORLDS[settings.animeWorld] ?? ANIME_WORLDS.clannad;
  const worldStickers =
    STICKER_LIST_BY_WORLD[settings.animeWorld] ?? STICKER_LIST_BY_WORLD.clannad;

  const saveNickname = () => {
    const clean = nameInput.trim();
    if (clean) {
      onUpdateSettings({ nickname: clean });
    } else {
      setNameInput(settings.nickname);
    }
    setEditingName(false);
  };

  return (
    <div className="space-y-4 px-4 pb-28 pt-2">
      {/* Profile Card */}
      <section
        className="rounded-[26px] border-2 p-4"
        style={{
          backgroundColor: 'var(--mm-surface)',
          borderColor: 'var(--mm-border)',
          boxShadow: '0 4px 0 var(--mm-border), 0 8px 18px var(--mm-shadow)',
        }}
      >
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={() => setShowAvatarPicker((v) => !v)}
            aria-label="更换头像贴纸"
            className="mochi-btn relative flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl border-2 border-[var(--mm-border)] bg-[var(--mm-accent-soft)]"
          >
            <KawaiiSticker id={settings.avatarSticker} size={44} />
            <span className="absolute -bottom-1 -right-1 rounded-full bg-[var(--mm-accent)] px-1.5 py-0.5 text-[9px] font-extrabold text-[var(--mm-accent-text)]">
              换
            </span>
          </button>

          <div className="min-w-0 flex-1">
            {editingName ? (
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  autoFocus
                  maxLength={14}
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') saveNickname();
                  }}
                  onBlur={saveNickname}
                  className="w-full rounded-xl border-2 border-[var(--mm-accent)] bg-[var(--mm-surface-soft)] px-2.5 py-1 text-sm font-extrabold text-[var(--mm-ink)] focus:outline-none"
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setNameInput(settings.nickname);
                  setEditingName(true);
                }}
                className="text-left"
              >
                <h1 className="text-lg font-extrabold text-[var(--mm-ink)]">
                  {settings.nickname} ✎
                </h1>
              </button>
            )}
            <p className="mt-0.5 text-xs font-semibold text-[var(--mm-ink-muted)]">
              已珍藏 {activeCount} 条可爱备忘录 · 回收站 {trashedMemos.length} 条
            </p>
          </div>
        </div>

        {showAvatarPicker && (
          <div className="animate-pop-in mt-3.5 border-t border-[var(--mm-border)] pt-3">
            <p className="mb-2 text-xs font-bold text-[var(--mm-ink-muted)]">
              选择一个代表你的萌物头像：
            </p>
            <div className="grid grid-cols-8 gap-1.5">
              {worldStickers.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    onUpdateSettings({ avatarSticker: st.id as StickerId });
                    setShowAvatarPicker(false);
                  }}
                  className={`mochi-btn flex items-center justify-center rounded-xl p-1 ${
                    settings.avatarSticker === st.id
                      ? 'bg-[var(--mm-accent-soft)] ring-2 ring-[var(--mm-accent)]'
                      : 'bg-[var(--mm-surface-soft)]'
                  }`}
                >
                  <KawaiiSticker id={st.id} size={24} />
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Two-Tier Anime World + 4 Sub-Themes Switcher */}
      <section
        className="rounded-[26px] border-2 p-4"
        style={{
          backgroundColor: 'var(--mm-surface)',
          borderColor: 'var(--mm-border)',
        }}
      >
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-[var(--mm-ink)]">
            <Sparkles className="h-4 w-4 text-[var(--mm-accent)]" />
            手账动漫主题换肤
          </h2>
          <span className="text-[10.5px] font-bold text-[var(--mm-ink-muted)]">
            切换不影响便签内容
          </span>
        </div>

        {/* Tier 1: Anime World Selector (CLANNAD vs K-ON!) */}
        <div className="mb-3 grid grid-cols-2 gap-2 rounded-2xl bg-[var(--mm-surface-soft)] p-1.5">
          {(['clannad', 'k-on'] as AnimeWorldId[]).map((worldId) => {
            const meta = ANIME_WORLDS[worldId];
            const active = settings.animeWorld === worldId;
            return (
              <button
                key={worldId}
                type="button"
                onClick={() => onSwitchWorld(worldId)}
                className={`mochi-btn flex flex-col items-start rounded-xl px-3 py-2 text-left transition-all ${
                  active
                    ? 'bg-[var(--mm-accent)] text-[var(--mm-accent-text)] shadow-xs'
                    : 'bg-transparent text-[var(--mm-ink)] hover:bg-black/5'
                }`}
              >
                <span className="flex items-center gap-1 text-xs font-extrabold">
                  <span>{meta.badgeEmoji}</span>
                  <span>{meta.name}</span>
                </span>
                <span
                  className={`mt-0.5 text-[10px] font-semibold ${
                    active
                      ? 'text-[var(--mm-accent-text)]/90'
                      : 'text-[var(--mm-ink-muted)]'
                  }`}
                >
                  {meta.subtitle}
                </span>
              </button>
            );
          })}
        </div>

        {/* Tier 2: 4 Curated Sub-Themes for the Active Anime World */}
        <p className="mb-2 text-[11px] font-bold text-[var(--mm-ink-muted)]">
          {worldMeta.badgeEmoji} 当前可选「{worldMeta.shortName}」专属配色（4 款）：
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          {worldMeta.themeIds.map((themeId) => {
            const theme = APP_THEMES[themeId];
            const selected = settings.theme === themeId;
            return (
              <button
                key={themeId}
                type="button"
                onClick={() => onSelectTheme(themeId)}
                className={`mochi-btn relative flex flex-col items-start rounded-2xl border-2 p-3 text-left transition-all ${
                  selected
                    ? 'border-[var(--mm-accent)] ring-2 ring-[var(--mm-accent)]/30'
                    : 'border-[var(--mm-border)]'
                }`}
                style={{ backgroundColor: theme.bg }}
              >
                <div className="mb-2 flex w-full items-center justify-between">
                  <div className="flex items-center gap-1">
                    <span
                      className="h-4 w-4 rounded-full border border-white/70"
                      style={{ backgroundColor: theme.accent }}
                    />
                    <span
                      className="h-4 w-4 rounded-full border border-white/70"
                      style={{ backgroundColor: theme.surfaceSoft }}
                    />
                  </div>
                  {selected ? (
                    <span
                      className="flex h-5 w-5 items-center justify-center rounded-full"
                      style={{
                        backgroundColor: theme.accent,
                        color: theme.accentText,
                      }}
                    >
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                  ) : (
                    <span
                      className="rounded-full px-1.5 py-0.5 text-[10px] font-bold"
                      style={{
                        backgroundColor: theme.accentSoft,
                        color: theme.inkMuted,
                      }}
                    >
                      {theme.badge}
                    </span>
                  )}
                </div>
                <span
                  className="text-xs font-extrabold"
                  style={{ color: theme.ink }}
                >
                  {theme.name}
                </span>
                <span
                  className="text-[10.5px] font-semibold"
                  style={{ color: theme.inkMuted }}
                >
                  {theme.subtitle}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Cute Preferences */}
      <section
        className="space-y-3 rounded-[26px] border-2 p-4"
        style={{
          backgroundColor: 'var(--mm-surface)',
          borderColor: 'var(--mm-border)',
        }}
      >
        <h2 className="text-sm font-extrabold text-[var(--mm-ink)]">
          🎀 装扮与交互设置
        </h2>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {settings.soundEnabled ? (
              <Volume2 className="h-4 w-4 text-[var(--mm-accent)]" />
            ) : (
              <VolumeX className="h-4 w-4 text-[var(--mm-ink-muted)]" />
            )}
            <span className="text-xs font-bold text-[var(--mm-ink)]">
              可爱按键音效
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.soundEnabled}
            onClick={() =>
              onUpdateSettings({ soundEnabled: !settings.soundEnabled })
            }
            className={`relative h-6.5 w-11 rounded-full transition-colors ${
              settings.soundEnabled
                ? 'bg-[var(--mm-accent)]'
                : 'bg-[var(--mm-border)]'
            }`}
          >
            <span
              className={`absolute top-0.5 h-5.5 w-5.5 rounded-full bg-white shadow-xs transition-transform ${
                settings.soundEnabled ? 'left-5' : 'left-0.5'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[var(--mm-ink)]">
            {worldMeta.ambienceToggleLabel}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={settings.showSakuraambience !== false}
            onClick={() =>
              onUpdateSettings({
                showSakuraambience: settings.showSakuraambience === false,
              })
            }
            className={`relative h-6.5 w-11 rounded-full transition-colors ${
              settings.showSakuraambience !== false
                ? 'bg-[var(--mm-accent)]'
                : 'bg-[var(--mm-border)]'
            }`}
          >
            <span
              className={`absolute top-0.5 h-5.5 w-5.5 rounded-full bg-white shadow-xs transition-transform ${
                settings.showSakuraambience !== false ? 'left-5' : 'left-0.5'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[var(--mm-ink)]">
            🏷️ 便签顶部显示和纸胶带
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={settings.showWashiTape}
            onClick={() =>
              onUpdateSettings({ showWashiTape: !settings.showWashiTape })
            }
            className={`relative h-6.5 w-11 rounded-full transition-colors ${
              settings.showWashiTape
                ? 'bg-[var(--mm-accent)]'
                : 'bg-[var(--mm-border)]'
            }`}
          >
            <span
              className={`absolute top-0.5 h-5.5 w-5.5 rounded-full bg-white shadow-xs transition-transform ${
                settings.showWashiTape ? 'left-5' : 'left-0.5'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[var(--mm-ink)]">
            🔤 便签字号
          </span>
          <div className="flex gap-1 rounded-full bg-[var(--mm-surface-soft)] p-1">
            {(
              [
                { id: 'sm', label: '精致' },
                { id: 'md', label: '适中' },
                { id: 'lg', label: '舒适大字' },
              ] as { id: FontSizeOption; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onUpdateSettings({ fontSize: opt.id })}
                className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold ${
                  settings.fontSize === opt.id
                    ? 'bg-[var(--mm-accent)] text-[var(--mm-accent-text)]'
                    : 'text-[var(--mm-ink-muted)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="hidden items-center justify-between sm:flex">
          <div className="flex items-center gap-2">
            <MonitorSmartphone className="h-4 w-4 text-[var(--mm-accent)]" />
            <span className="text-xs font-bold text-[var(--mm-ink)]">
              电脑端显示手机机身外框
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.desktopPhoneFrame}
            onClick={() =>
              onUpdateSettings({
                desktopPhoneFrame: !settings.desktopPhoneFrame,
              })
            }
            className={`relative h-6.5 w-11 rounded-full transition-colors ${
              settings.desktopPhoneFrame
                ? 'bg-[var(--mm-accent)]'
                : 'bg-[var(--mm-border)]'
            }`}
          >
            <span
              className={`absolute top-0.5 h-5.5 w-5.5 rounded-full bg-white shadow-xs transition-transform ${
                settings.desktopPhoneFrame ? 'left-5' : 'left-0.5'
              }`}
            />
          </button>
        </div>
      </section>

      {/* Trash / Recycle Bin */}
      <section
        className="rounded-[26px] border-2 p-4"
        style={{
          backgroundColor: 'var(--mm-surface)',
          borderColor: 'var(--mm-border)',
        }}
      >
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowTrash((v) => !v)}
            className="flex items-center gap-2 text-left"
          >
            <Trash2 className="h-4 w-4 text-rose-400" />
            <span className="text-sm font-extrabold text-[var(--mm-ink)]">
              回收站 ({trashedMemos.length})
            </span>
          </button>
          <div className="flex items-center gap-2">
            {trashedMemos.length > 0 && showTrash && (
              <button
                type="button"
                onClick={onEmptyTrash}
                className="mochi-btn rounded-full bg-rose-500/10 px-2.5 py-1 text-[11px] font-bold text-rose-500"
              >
                全部清空
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowTrash((v) => !v)}
              className="rounded-full bg-[var(--mm-surface-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--mm-ink-muted)]"
            >
              {showTrash ? '收起' : '查看'}
            </button>
          </div>
        </div>

        {showTrash && (
          <div className="mt-3 space-y-2 border-t border-[var(--mm-border)] pt-3">
            {trashedMemos.length === 0 ? (
              <p className="py-2 text-center text-xs font-semibold text-[var(--mm-ink-muted)]">
                回收站干干净净哒 ✨
              </p>
            ) : (
              trashedMemos.map((memo) => (
                <div
                  key={memo.id}
                  className="flex items-center justify-between gap-2 rounded-2xl bg-[var(--mm-surface-soft)] px-3 py-2"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-extrabold text-[var(--mm-ink)]">
                      {memo.title || '无标题备忘'}
                    </p>
                    <p className="text-[10.5px] text-[var(--mm-ink-muted)]">
                      删除于 {formatShortRelative(memo.deletedAt ?? memo.updatedAt)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRestoreMemo(memo.id)}
                    aria-label="恢复备忘录"
                    className="mochi-btn flex items-center gap-1 rounded-full bg-[var(--mm-accent-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--mm-accent-dark)]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    恢复
                  </button>
                  <button
                    type="button"
                    onClick={() => onPermanentDelete(memo.id)}
                    aria-label="彻底删除"
                    className="mochi-btn rounded-full bg-rose-500/10 p-1.5 text-rose-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </section>

      {/* Data Backup & Mobile Install */}
      <section
        className="space-y-2.5 rounded-[26px] border-2 p-4"
        style={{
          backgroundColor: 'var(--mm-surface)',
          borderColor: 'var(--mm-border)',
        }}
      >
        <h2 className="text-sm font-extrabold text-[var(--mm-ink)]">
          💾 数据备份与手机安装
        </h2>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onExportBackup}
            className="mochi-btn flex items-center justify-center gap-1.5 rounded-2xl bg-[var(--mm-surface-soft)] py-2.5 text-xs font-extrabold text-[var(--mm-ink)]"
          >
            <Download className="h-4 w-4 text-[var(--mm-accent)]" />
            导出备份
          </button>

          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="mochi-btn flex items-center justify-center gap-1.5 rounded-2xl bg-[var(--mm-surface-soft)] py-2.5 text-xs font-extrabold text-[var(--mm-ink)]"
          >
            <Upload className="h-4 w-4 text-[var(--mm-accent)]" />
            导入恢复
          </button>
        </div>

        <button
          type="button"
          onClick={onRestoreClannadSamples}
          className="mochi-btn flex w-full items-center justify-center gap-1.5 rounded-2xl bg-[var(--mm-accent-soft)] py-2.5 text-xs font-extrabold text-[var(--mm-accent-dark)]"
        >
          <Sparkles className="h-3.5 w-3.5" />
          重新放入 CLANNAD 演剧部与面包店示例便签
        </button>

        <input
          ref={importInputRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onImportBackup(file);
            e.target.value = '';
          }}
        />

        {canInstallPwa && (
          <button
            type="button"
            onClick={onInstallPwa}
            className="mochi-btn flex w-full items-center justify-center gap-1.5 rounded-2xl bg-[var(--mm-accent)] py-2.5 text-xs font-extrabold text-[var(--mm-accent-text)]"
          >
            <Smartphone className="h-4 w-4" />
            一键安装「团子备忘录」到手机桌面
          </button>
        )}

        <button
          type="button"
          onClick={() => setShowInstallGuide((v) => !v)}
          className="flex w-full items-center justify-between rounded-2xl bg-[var(--mm-surface-soft)] px-3.5 py-2.5 text-xs font-bold text-[var(--mm-ink)]"
        >
          <span className="flex items-center gap-1.5">
            <Smartphone className="h-4 w-4 text-[var(--mm-accent)]" />
            怎么安装到 iPhone / 安卓手机？
          </span>
          <span className="text-[11px] text-[var(--mm-ink-muted)]">
            {showInstallGuide ? '收起' : '查看教程'}
          </span>
        </button>

        {showInstallGuide && (
          <div className="animate-pop-in space-y-1.5 rounded-2xl bg-[var(--mm-surface-soft)] p-3 text-[11.5px] leading-relaxed text-[var(--mm-ink-muted)]">
            <p>
              <strong className="text-[var(--mm-ink)]">1. 免打包直接安装到手机（推荐）：</strong>
              在电脑双击项目里的 <code>启动备忘录App.bat</code>，手机连同一 Wi-Fi 打开显示的局域网地址：
            </p>
            <p>• iPhone Safari：点底部分享按钮 →「添加到主屏幕」</p>
            <p>• 安卓 Chrome / Edge：点右上角菜单 →「安装应用 / 添加到主屏幕」</p>
            <p>
              <strong className="text-[var(--mm-ink)]">2. 打包成原生 Android APK：</strong>
              已内置 Capacitor 原生桥接与 Android 工程，使用 Android Studio 打开 <code>E:\MochiMemo\android</code> 即可一键编译安装 APK。
            </p>
          </div>
        )}
      </section>
    </div>
  );
};
