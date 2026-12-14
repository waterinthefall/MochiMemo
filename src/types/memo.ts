export type PaperColor =
  | 'cream'
  | 'strawberry'
  | 'butter'
  | 'mint'
  | 'sky'
  | 'lavender'
  | 'peach';

export type PaperPattern = 'plain' | 'dots' | 'lines' | 'grid';

export type WashiTapeStyle =
  | 'none'
  | 'strawberry-dots'
  | 'matcha-gingham'
  | 'sky-stripes'
  | 'star-candy'
  | 'lavender-hearts';

export type StickerId =
  | 'mochi'
  | 'strawberry'
  | 'cat'
  | 'bunny'
  | 'bear'
  | 'sakura'
  | 'star'
  | 'cloud'
  | 'boba'
  | 'cake'
  | 'spark'
  | 'letter'
  | 'book'
  | 'bag'
  | 'music'
  | 'moon';

export type AnimeWorldId = 'clannad' | 'k-on';

export type BuiltinTrackId =
  | 'clannad-dango'
  | 'clannad-nagisa'
  | 'clannad-toki'
  | 'clannad-shionari'
  | 'kon-fuwa'
  | 'kon-dontsaylazy'
  | 'kon-cagayake'
  | 'kon-tenshi';

export type MusicTrackId = BuiltinTrackId | 'custom-audio';

export type MusicAudioMode = 'original' | 'musicbox';

export type AppThemeId =
  | 'sakura-hill'
  | 'furukawa-bakery'
  | 'fuko-starfish'
  | 'illusionary-world'
  | 'htt-teatime'
  | 'giita-sunburst'
  | 'mio-bass'
  | 'budokan-encore';

export type ActiveTab = 'home' | 'calendar' | 'todo' | 'settings';

export type ViewMode = 'masonry' | 'list';

export type FontSizeOption = 'sm' | 'md' | 'lg';

export type MascotMood = 'happy' | 'excited' | 'sleepy' | 'writing' | 'proud' | 'shy';

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface MemoCategory {
  id: string;
  name: string;
  sticker: StickerId;
  color: string;
  isDefault?: boolean;
}

export interface Memo {
  id: string;
  title: string;
  content: string;
  checklist: ChecklistItem[];
  categoryId: string;
  tags: string[];
  paperColor: PaperColor;
  paperPattern: PaperPattern;
  washiTape: WashiTapeStyle;
  stickerId: StickerId;
  doodleDataUrl?: string;
  imageDataUrl?: string;
  reminderAt?: string;
  reminderNotified?: boolean;
  pinned: boolean;
  deletedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserSettings {
  nickname: string;
  avatarSticker: StickerId;
  animeWorld: AnimeWorldId;
  theme: AppThemeId;
  lastThemeByWorld?: Partial<Record<AnimeWorldId, AppThemeId>>;
  selectedTrackByWorld?: Partial<Record<AnimeWorldId, MusicTrackId>>;
  musicAudioMode?: MusicAudioMode;
  musicLoopSingle?: boolean;
  customAudioName?: string;
  customAudioDataUrl?: string;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  viewMode: ViewMode;
  showWashiTape: boolean;
  showSakuraambience?: boolean;
  fontSize: FontSizeOption;
  desktopPhoneFrame: boolean;
}

export interface AppBackupPayload {
  version: number;
  exportedAt: string;
  appName: string;
  memos: Memo[];
  categories: MemoCategory[];
  settings: UserSettings;
}
