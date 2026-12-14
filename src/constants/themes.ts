import type {
  AnimeWorldId,
  AppThemeId,
  BuiltinTrackId,
  Memo,
  MemoCategory,
  PaperColor,
  PaperPattern,
  StickerId,
  UserSettings,
  WashiTapeStyle,
} from '../types/memo';

export interface MusicTrackMeta {
  id: BuiltinTrackId;
  world: AnimeWorldId;
  title: string;
  shortTitle: string;
  artist: string;
  subtitle: string;
  tag: string;
  audioUrl: string;
  fallbackNeteaseId: string;
  lyricBanner: string;
}

export const MUSIC_TRACKS: Record<BuiltinTrackId, MusicTrackMeta> = {
  'clannad-dango': {
    id: 'clannad-dango',
    world: 'clannad',
    title: 'だんご大家族（团子大家族）',
    shortTitle: '团子大家族',
    artist: '茶太',
    subtitle: '茶太 原唱 · CLANNAD ED 完整版',
    tag: 'ED 原唱',
    audioUrl: './music/clannad-dango.mp3',
    fallbackNeteaseId: '760226',
    lyricBanner: '♪ だんご、だんご、だんご、だんご、だんご大家族 ~（茶太 原唱）',
  },
  'clannad-nagisa': {
    id: 'clannad-nagisa',
    world: 'clannad',
    title: '渚（古河渚角色原声）',
    shortTitle: '渚 · 原声',
    artist: 'Key Sounds Label',
    subtitle: '麻枝准作曲 · CLANNAD OST 原版',
    tag: 'OST 原版',
    audioUrl: './music/clannad-nagisa.mp3',
    fallbackNeteaseId: '22706980',
    lyricBanner: '♪ 樱花坡道下的温暖微风 ——《渚》原版 OST',
  },
  'clannad-toki': {
    id: 'clannad-toki',
    world: 'clannad',
    title: '時を刻む唄（铭刻时间的歌）',
    shortTitle: '铭刻时间的歌',
    artist: 'Lia',
    subtitle: 'Lia 原唱 · After Story OP 完整版',
    tag: 'OP 原唱',
    audioUrl: './music/clannad-toki.mp3',
    fallbackNeteaseId: '608669',
    lyricBanner: '♪ 君だけが過ぎ去った坂の途中は 暖かな日だまりができてた ~（Lia 原唱）',
  },
  'clannad-shionari': {
    id: 'clannad-shionari',
    world: 'clannad',
    title: '小さな手のひら（小小的手心）',
    shortTitle: '小小的手心',
    artist: '茶太',
    subtitle: '茶太 原唱 · After Story 大结局完结曲',
    tag: '完结原唱',
    audioUrl: './music/clannad-shionari.mp3',
    fallbackNeteaseId: '760173',
    lyricBanner: '♪ 季節は巡り 森は染められ 風は奏でて 想い溢れて ~（茶太 原唱）',
  },
  'kon-fuwa': {
    id: 'kon-fuwa',
    world: 'k-on',
    title: 'ふわふわ時間（轻飘飘时间）',
    shortTitle: '轻飘飘时间',
    artist: '桜高軽音部',
    subtitle: '樱高轻音部 原唱 · HTT 招牌代表曲',
    tag: '原唱完整版',
    audioUrl: './music/kon-fuwa.mp3',
    fallbackNeteaseId: '26201899',
    lyricBanner: '♫ 君を見てると いつもハート DOKI☆DOKI ~ ふわふわ時間 ♪',
  },
  'kon-dontsaylazy': {
    id: 'kon-dontsaylazy',
    world: 'k-on',
    title: 'Don\'t say "lazy"',
    shortTitle: 'Don\'t say lazy',
    artist: '桜高軽音部 (秋山澪)',
    subtitle: '樱高轻音部 原唱 · 轻音少女 ED1',
    tag: 'ED1 原唱',
    audioUrl: './music/kon-dontsaylazy.mp3',
    fallbackNeteaseId: '26201885',
    lyricBanner: '♫ Please don\'t say "You are lazy" だって本当は crazy!',
  },
  'kon-cagayake': {
    id: 'kon-cagayake',
    world: 'k-on',
    title: 'Cagayake! GIRLS',
    shortTitle: 'Cagayake! GIRLS',
    artist: '桜高軽音部 (平泽唯)',
    subtitle: '樱高轻音部 原唱 · 轻音少女 OP1 主题曲',
    tag: 'OP1 原唱',
    audioUrl: './music/kon-cagayake.mp3',
    fallbackNeteaseId: '26201861',
    lyricBanner: '♫ Chatting Now! ガチでカシマシ 決して終わらない Girls\' Talk!',
  },
  'kon-tenshi': {
    id: 'kon-tenshi',
    world: 'k-on',
    title: '天使にふれたよ!（相遇天使）',
    shortTitle: '相遇天使',
    artist: '放課後ティータイム',
    subtitle: '放课后茶会 原唱 · 第 24 话毕业致梓喵曲',
    tag: '毕业原唱',
    audioUrl: './music/kon-tenshi.mp3',
    fallbackNeteaseId: '26201959',
    lyricBanner: '♫ でもね、会えたよ！すてきな天使に 卒業は終わりじゃない ~',
  },
};

export const TRACKS_BY_WORLD: Record<AnimeWorldId, BuiltinTrackId[]> = {
  clannad: [
    'clannad-dango',
    'clannad-nagisa',
    'clannad-toki',
    'clannad-shionari',
  ],
  'k-on': ['kon-fuwa', 'kon-dontsaylazy', 'kon-cagayake', 'kon-tenshi'],
};

export interface AnimeWorldMeta {
  id: AnimeWorldId;
  name: string;
  shortName: string;
  subtitle: string;
  badgeEmoji: string;
  statusTitle: string;
  musicButtonLabel: string;
  musicPlayingLabel: string;
  musicPlayingLyric: string;
  musicToast: string;
  ambienceToggleLabel: string;
  defaultTheme: AppThemeId;
  themeIds: AppThemeId[];
}

export const ANIME_WORLDS: Record<AnimeWorldId, AnimeWorldMeta> = {
  clannad: {
    id: 'clannad',
    name: 'CLANNAD',
    shortName: 'CLANNAD',
    subtitle: '古河渚 · 团子大家族',
    badgeEmoji: '🌸',
    statusTitle: '团子大家族 · CLANNAD',
    musicButtonLabel: '团子八音盒',
    musicPlayingLabel: '演奏中 ♪',
    musicPlayingLyric: '♪ だんご、だんご、だんご、だんご、だんご大家族 ~',
    musicToast: '八音盒开始演奏《だんご大家族》啦 ♪',
    ambienceToggleLabel: '🌸 飘落樱花瓣 / 幻想世界光玉特效',
    defaultTheme: 'sakura-hill',
    themeIds: [
      'sakura-hill',
      'furukawa-bakery',
      'fuko-starfish',
      'illusionary-world',
    ],
  },
  'k-on': {
    id: 'k-on',
    name: '轻音少女 K-ON!',
    shortName: '轻音少女',
    subtitle: '放课后茶会 · HTT',
    badgeEmoji: '🎸',
    statusTitle: '放课后茶会 · K-ON!',
    musicButtonLabel: '放课后演奏',
    musicPlayingLabel: '演奏中 ♫',
    musicPlayingLyric: '♫ ふわふわ時間 ♪ 放学后一起喝红茶弹吉他吧 ~',
    musicToast: '轻音部开始演奏《ふわふわ時間》啦 🎸',
    ambienceToggleLabel: '🎵 飘落音符 / 武道馆星光特效',
    defaultTheme: 'htt-teatime',
    themeIds: [
      'htt-teatime',
      'giita-sunburst',
      'mio-bass',
      'budokan-encore',
    ],
  },
};

export interface ThemePalette {
  id: AppThemeId;
  world: AnimeWorldId;
  name: string;
  subtitle: string;
  badge: string;
  isDark: boolean;
  statusBarColor: string;
  bg: string;
  bgDot: string;
  surface: string;
  surfaceSoft: string;
  ink: string;
  inkMuted: string;
  accent: string;
  accentDark: string;
  accentSoft: string;
  accentText: string;
  border: string;
  shadow: string;
  navBg: string;
  outerBg: string;
}

export const APP_THEMES: Record<AppThemeId, ThemePalette> = {
  // ================= CLANNAD 4 Sub-Themes =================
  'sakura-hill': {
    id: 'sakura-hill',
    world: 'clannad',
    name: '樱花坡道',
    subtitle: '古河渚与春天的坡道',
    badge: '默认',
    isDark: false,
    statusBarColor: '#FFF7F8',
    bg: '#FFF7F8',
    bgDot: 'rgba(236, 168, 184, 0.30)',
    surface: '#FFFFFF',
    surfaceSoft: '#FFEDF2',
    ink: '#4D3530',
    inkMuted: '#8F6E68',
    accent: '#F4799B',
    accentDark: '#D9597D',
    accentSoft: '#FFE4EC',
    accentText: '#FFFFFF',
    border: '#F5D8E0',
    shadow: 'rgba(138, 79, 93, 0.11)',
    navBg: 'rgba(255, 251, 252, 0.93)',
    outerBg: 'linear-gradient(135deg, #FFE1EA 0%, #FFF6EE 50%, #FFEAF0 100%)',
  },
  'furukawa-bakery': {
    id: 'furukawa-bakery',
    world: 'clannad',
    name: '古河面包店',
    subtitle: '早苗阿姨的阳光面包房',
    badge: '温暖',
    isDark: false,
    statusBarColor: '#FFF9EE',
    bg: '#FFF9EE',
    bgDot: 'rgba(222, 173, 118, 0.28)',
    surface: '#FFFFFF',
    surfaceSoft: '#FFF0D9',
    ink: '#4C3625',
    inkMuted: '#8E7158',
    accent: '#E89249',
    accentDark: '#C97530',
    accentSoft: '#FFEAD2',
    accentText: '#FFFFFF',
    border: '#F2DEC4',
    shadow: 'rgba(138, 95, 48, 0.11)',
    navBg: 'rgba(255, 252, 245, 0.93)',
    outerBg: 'linear-gradient(135deg, #FFEBD2 0%, #FFF9E8 52%, #FFE5D4 100%)',
  },
  'fuko-starfish': {
    id: 'fuko-starfish',
    world: 'clannad',
    name: '风子的海星',
    subtitle: '请收下这只海星吧 ☆',
    badge: '治愈',
    isDark: false,
    statusBarColor: '#F6FBF5',
    bg: '#F6FBF5',
    bgDot: 'rgba(134, 188, 142, 0.27)',
    surface: '#FFFFFF',
    surfaceSoft: '#E9F7EB',
    ink: '#354537',
    inkMuted: '#6D826F',
    accent: '#5EB37A',
    accentDark: '#45945F',
    accentSoft: '#E0F4E5',
    accentText: '#FFFFFF',
    border: '#D4E9D8',
    shadow: 'rgba(64, 110, 75, 0.10)',
    navBg: 'rgba(250, 253, 249, 0.93)',
    outerBg: 'linear-gradient(135deg, #E1F5E6 0%, #FBF9E8 52%, #E6F6F2 100%)',
  },
  'illusionary-world': {
    id: 'illusionary-world',
    world: 'clannad',
    name: '光玉与星空',
    subtitle: '幻想世界的温柔微光',
    badge: '星夜',
    isDark: true,
    statusBarColor: '#1E1B2E',
    bg: '#1E1B2E',
    bgDot: 'rgba(202, 184, 240, 0.16)',
    surface: '#2A2640',
    surfaceSoft: '#353050',
    ink: '#F8EFF6',
    inkMuted: '#BFB4D4',
    accent: '#FF9EB8',
    accentDark: '#E37A97',
    accentSoft: '#47334C',
    accentText: '#241824',
    border: '#423B60',
    shadow: 'rgba(8, 5, 18, 0.38)',
    navBg: 'rgba(38, 34, 58, 0.94)',
    outerBg: 'linear-gradient(135deg, #151224 0%, #241E3B 55%, #1A2238 100%)',
  },

  // ================= 轻音少女 K-ON! 4 Sub-Themes =================
  'htt-teatime': {
    id: 'htt-teatime',
    world: 'k-on',
    name: '放课后茶会',
    subtitle: '音乐室红茶与草莓蛋糕',
    badge: 'HTT',
    isDark: false,
    statusBarColor: '#FFF8F4',
    bg: '#FFF8F4',
    bgDot: 'rgba(238, 142, 152, 0.28)',
    surface: '#FFFFFF',
    surfaceSoft: '#FFEBE8',
    ink: '#482F32',
    inkMuted: '#8D696D',
    accent: '#F0647A',
    accentDark: '#D4485E',
    accentSoft: '#FFE2E7',
    accentText: '#FFFFFF',
    border: '#F4D5D9',
    shadow: 'rgba(145, 72, 84, 0.11)',
    navBg: 'rgba(255, 251, 249, 0.93)',
    outerBg: 'linear-gradient(135deg, #FFDCE2 0%, #FFF6E8 50%, #FFE7DD 100%)',
  },
  'giita-sunburst': {
    id: 'giita-sunburst',
    world: 'k-on',
    name: '吉太与轻音部',
    subtitle: '平泽唯的日落色吉他',
    badge: '元气',
    isDark: false,
    statusBarColor: '#FFF9ED',
    bg: '#FFF9ED',
    bgDot: 'rgba(232, 168, 86, 0.28)',
    surface: '#FFFFFF',
    surfaceSoft: '#FFF0CE',
    ink: '#4A3320',
    inkMuted: '#8C6E52',
    accent: '#EE8B3A',
    accentDark: '#CE6F22',
    accentSoft: '#FFE8CE',
    accentText: '#FFFFFF',
    border: '#F2DCBA',
    shadow: 'rgba(140, 88, 36, 0.11)',
    navBg: 'rgba(255, 252, 244, 0.93)',
    outerBg: 'linear-gradient(135deg, #FFE5C2 0%, #FFF9E2 52%, #FFDCC8 100%)',
  },
  'mio-bass': {
    id: 'mio-bass',
    world: 'k-on',
    name: '蓝白青春（澪）',
    subtitle: '秋山澪的清爽海风蓝',
    badge: '清爽',
    isDark: false,
    statusBarColor: '#F4F9FF',
    bg: '#F4F9FF',
    bgDot: 'rgba(130, 175, 235, 0.27)',
    surface: '#FFFFFF',
    surfaceSoft: '#E6F1FF',
    ink: '#2F3B54',
    inkMuted: '#6D7C9C',
    accent: '#5B8DEF',
    accentDark: '#4171D1',
    accentSoft: '#E2ECFF',
    accentText: '#FFFFFF',
    border: '#D2E2FA',
    shadow: 'rgba(58, 92, 160, 0.10)',
    navBg: 'rgba(248, 251, 255, 0.93)',
    outerBg: 'linear-gradient(135deg, #DCEBFF 0%, #F4F7FF 52%, #E2F4FF 100%)',
  },
  'budokan-encore': {
    id: 'budokan-encore',
    world: 'k-on',
    name: '武道馆星空',
    subtitle: '学园祭安可与毕业星夜',
    badge: '安可夜',
    isDark: true,
    statusBarColor: '#1C1D30',
    bg: '#1C1D30',
    bgDot: 'rgba(245, 190, 130, 0.16)',
    surface: '#282942',
    surfaceSoft: '#333554',
    ink: '#F9F2F6',
    inkMuted: '#BBBCCE',
    accent: '#FF8FA3',
    accentDark: '#E36B81',
    accentSoft: '#483448',
    accentText: '#231722',
    border: '#3F4266',
    shadow: 'rgba(7, 8, 20, 0.40)',
    navBg: 'rgba(35, 36, 58, 0.94)',
    outerBg: 'linear-gradient(135deg, #131426 0%, #261F3D 55%, #19243B 100%)',
  },
};

export function normalizeThemeId(raw?: string): AppThemeId {
  if (raw && raw in APP_THEMES) return raw as AppThemeId;
  if (raw === 'matcha-pudding') return 'fuko-starfish';
  if (raw === 'blueberry-soda') return 'furukawa-bakery';
  if (raw === 'starry-bear') return 'illusionary-world';
  return 'sakura-hill';
}

export function normalizeAnimeWorld(
  rawWorld?: string,
  themeId?: AppThemeId
): AnimeWorldId {
  if (rawWorld === 'clannad' || rawWorld === 'k-on') return rawWorld;
  if (themeId && APP_THEMES[themeId]) return APP_THEMES[themeId].world;
  return 'clannad';
}

export interface PaperStyle {
  id: PaperColor;
  label: string;
  lightBg: string;
  lightBorder: string;
  lightShadow: string;
  darkBg: string;
  darkBorder: string;
  swatch: string;
}

export const PAPER_STYLES: Record<PaperColor, PaperStyle> = {
  cream: {
    id: 'cream',
    label: '牛奶白',
    lightBg: '#FFFFFF',
    lightBorder: '#F2DFE2',
    lightShadow: '#F0D7DC',
    darkBg: '#2F2A45',
    darkBorder: '#474066',
    swatch: '#FFFDF9',
  },
  strawberry: {
    id: 'strawberry',
    label: '樱花粉',
    lightBg: '#FFF0F5',
    lightBorder: '#FAD0DF',
    lightShadow: '#F5C2D4',
    darkBg: '#412A3E',
    darkBorder: '#64405E',
    swatch: '#FFD4E3',
  },
  butter: {
    id: 'butter',
    label: '奶油黄',
    lightBg: '#FFFBE6',
    lightBorder: '#F5E29C',
    lightShadow: '#EFD784',
    darkBg: '#3E3629',
    darkBorder: '#61533A',
    swatch: '#FFF0AD',
  },
  mint: {
    id: 'mint',
    label: '草木绿',
    lightBg: '#EEFCF3',
    lightBorder: '#BFEAD0',
    lightShadow: '#B0E0C4',
    darkBg: '#263B37',
    darkBorder: '#3C5E56',
    swatch: '#C5F2D7',
  },
  sky: {
    id: 'sky',
    label: '晴空蓝',
    lightBg: '#EEF6FF',
    lightBorder: '#C3DDFC',
    lightShadow: '#B3D1F8',
    darkBg: '#26354C',
    darkBorder: '#3D5375',
    swatch: '#C8E2FF',
  },
  lavender: {
    id: 'lavender',
    label: '藤花紫',
    lightBg: '#F6F0FF',
    lightBorder: '#DEC9FC',
    lightShadow: '#D1B7FA',
    darkBg: '#362C4D',
    darkBorder: '#574578',
    swatch: '#E1CEFF',
  },
  peach: {
    id: 'peach',
    label: '暖茶橘',
    lightBg: '#FFF3E8',
    lightBorder: '#FAD6BA',
    lightShadow: '#F4C6A3',
    darkBg: '#43312C',
    darkBorder: '#664940',
    swatch: '#FFDAC0',
  },
};

export const PAPER_PATTERNS: { id: PaperPattern; label: string }[] = [
  { id: 'plain', label: '纯色纸' },
  { id: 'dots', label: '手账点阵' },
  { id: 'lines', label: '温柔横线' },
  { id: 'grid', label: '小方格' },
];

export const WASHI_TAPES: { id: WashiTapeStyle; label: string; preview: string }[] = [
  { id: 'none', label: '无胶带', preview: 'transparent' },
  { id: 'strawberry-dots', label: '樱花波点', preview: '#FFB5C8' },
  { id: 'matcha-gingham', label: '春日格纹', preview: '#A8DDB5' },
  { id: 'sky-stripes', label: '蓝白条纹', preview: '#A9D1FF' },
  { id: 'star-candy', label: '星星糖纸', preview: '#FFE08A' },
  { id: 'lavender-hearts', label: '香芋信封', preview: '#D3B8FF' },
];

export const STICKER_LIST_BY_WORLD: Record<
  AnimeWorldId,
  { id: StickerId; label: string }[]
> = {
  clannad: [
    { id: 'mochi', label: '渚的粉团子' },
    { id: 'sakura', label: '坡道樱花' },
    { id: 'star', label: '风子海星' },
    { id: 'spark', label: '许愿光玉' },
    { id: 'cake', label: '古河面包' },
    { id: 'bunny', label: '烤团子黄' },
    { id: 'cloud', label: '水蓝团子' },
    { id: 'bear', label: '牡丹小猪' },
    { id: 'book', label: '演剧部台本' },
    { id: 'music', label: '团子八音盒' },
    { id: 'letter', label: '樱花信笺' },
    { id: 'cat', label: '小镇猫咪' },
    { id: 'strawberry', label: '甜心草莓' },
    { id: 'boba', label: '红豆甜汤' },
    { id: 'bag', label: '面包纸袋' },
    { id: 'moon', label: '幻想星夜' },
  ],
  'k-on': [
    { id: 'mochi', label: '吨酱小龟' },
    { id: 'sakura', label: '樱高校徽' },
    { id: 'star', label: '心形拨片' },
    { id: 'spark', label: '律的鼓棒' },
    { id: 'cake', label: '下午茶蛋糕' },
    { id: 'bunny', label: '紬的琴键' },
    { id: 'cloud', label: '轻飘飘棉花' },
    { id: 'bear', label: '发夹小熊' },
    { id: 'book', label: '轻音部乐谱' },
    { id: 'music', label: '唯的吉太' },
    { id: 'letter', label: '毕业纪念信' },
    { id: 'cat', label: '梓喵猫耳' },
    { id: 'strawberry', label: '被抢的草莓' },
    { id: 'boba', label: '放课后红茶' },
    { id: 'bag', label: '吉他琴包' },
    { id: 'moon', label: '学园祭星夜' },
  ],
};

// Default export alias for compatibility
export const STICKER_LIST = STICKER_LIST_BY_WORLD.clannad;

export const DEFAULT_CATEGORIES: MemoCategory[] = [
  { id: 'daily', name: '日常', sticker: 'mochi', color: '#F4799B', isDefault: true },
  { id: 'todo', name: '待办', sticker: 'star', color: '#FFB85C', isDefault: true },
  { id: 'idea', name: '灵感', sticker: 'spark', color: '#A38BFF', isDefault: true },
  { id: 'wish', name: '心愿单', sticker: 'sakura', color: '#FF758F', isDefault: true },
  { id: 'study', name: '社团', sticker: 'book', color: '#5EB37A', isDefault: true },
  { id: 'important', name: '重要', sticker: 'letter', color: '#5DA9FF', isDefault: true },
];

export const DEFAULT_SETTINGS: UserSettings = {
  nickname: '樱花坡道旅人',
  avatarSticker: 'mochi',
  animeWorld: 'clannad',
  theme: 'sakura-hill',
  lastThemeByWorld: {
    clannad: 'sakura-hill',
    'k-on': 'htt-teatime',
  },
  selectedTrackByWorld: {
    clannad: 'clannad-dango',
    'k-on': 'kon-fuwa',
  },
  musicAudioMode: 'original',
  musicLoopSingle: false,
  soundEnabled: true,
  hapticsEnabled: true,
  viewMode: 'masonry',
  showWashiTape: true,
  showSakuraambience: true,
  fontSize: 'md',
  desktopPhoneFrame: true,
};

export const QUOTES_BY_WORLD: Record<AnimeWorldId, string[]> = {
  clannad: [
    '“你喜欢这所学校吗？我非常、非常喜欢哦 🌸”',
    '“团子、团子、团子、团子，团子大家族 ~ 🎵”',
    '“遇到紧张的事，就小声喊一句『红豆面包！』给自己打气吧 🍞”',
    '“只要大家聚在一起，就像团子大家族一样永远不会孤单 🍡”',
    '“每一个认真的小小心愿，都会化作温柔发光的光玉 ✨”',
    '“请一定要收下风子用心雕刻的这只海星哦 ☆”',
    '“无论重来多少次，也一定不会后悔在樱花坡道与你相遇 🌸”',
  ],
  'k-on': [
    '“放学后先喝杯红茶、吃块草莓蛋糕再开始练习吧 🍰！”',
    '“我们不是说好了吗，五个人要一直在一起演奏下去 🎸”',
    '“吉太今天也有好好擦干净哦，干劲满满 ✨！”',
    '“梓喵～快戴上这个猫耳发箍嘛，喵～ 🐾”',
    '“轻飘飘时间 ♪ 只要大家在音乐室，普通的放学后也会闪闪发光！”',
    '“啊！澪蛋糕上的草莓又被紬大小姐一口吃掉啦 🍓！”',
    '“相遇天使 ♪ 谢谢你走进活动室，成为我们最珍贵的伙伴 ☕”',
  ],
};

export const MOCHI_QUOTES = QUOTES_BY_WORLD.clannad;

export function createSeedMemos(): Memo[] {
  const now = new Date();
  const todayEvening = new Date(now);
  todayEvening.setHours(20, 30, 0, 0);
  if (todayEvening.getTime() < now.getTime()) {
    todayEvening.setDate(todayEvening.getDate() + 1);
  }

  const tomorrowMorning = new Date(now);
  tomorrowMorning.setDate(tomorrowMorning.getDate() + 1);
  tomorrowMorning.setHours(9, 30, 0, 0);

  const hourAgo = new Date(now.getTime() - 3600 * 1000).toISOString();
  const twoHoursAgo = new Date(now.getTime() - 2 * 3600 * 1000).toISOString();
  const yesterday = new Date(now.getTime() - 24 * 3600 * 1000).toISOString();

  return [
    {
      id: 'seed-clannad-welcome',
      title: '欢迎来到团子大家族备忘录 🌸',
      content:
        '“你喜欢这座小镇吗？”\n这里是你的动漫风温柔手账小窝 ~\n\n• 去「我的」页面可在《CLANNAD》与《轻音少女 K-ON!》两大动漫世界间自由切换（备忘录内容完全保留不变！）\n• 每个动漫世界都配有专属的 4 套配色主题、16 款贴纸和首页曲目演奏！',
      checklist: [
        { id: 'cw1', text: '点首页右上角按钮听一段专属动漫旋律', done: true },
        { id: 'cw2', text: '去「我的」页面试试切换 CLANNAD 与轻音少女主题', done: false },
        { id: 'cw3', text: '在涂鸦板里随手画一幅小插画', done: false },
      ],
      categoryId: 'daily',
      tags: ['动漫手账', '温柔日常'],
      paperColor: 'strawberry',
      paperPattern: 'dots',
      washiTape: 'strawberry-dots',
      stickerId: 'mochi',
      pinned: true,
      createdAt: twoHoursAgo,
      updatedAt: hourAgo,
    },
    {
      id: 'seed-drama-club',
      title: '重建演剧部 · 春日小计划',
      content:
        '虽然站上舞台还是会有点紧张，但只要想起大家在身边，喊一声“红豆面包！”就能鼓起勇气！',
      checklist: [
        { id: 'dc1', text: '画好社团手绘招新海报贴在走廊', done: true },
        { id: 'dc2', text: '放学后去活动室准备道具和排练', done: false },
        { id: 'dc3', text: '练习舞台自我介绍与台词', done: false },
      ],
      categoryId: 'study',
      tags: ['社团日常', '打气'],
      paperColor: 'butter',
      paperPattern: 'lines',
      washiTape: 'star-candy',
      stickerId: 'book',
      reminderAt: tomorrowMorning.toISOString(),
      pinned: false,
      createdAt: hourAgo,
      updatedAt: hourAgo,
    },
    {
      id: 'seed-bakery',
      title: '放学后茶点与坡道野餐清单',
      content:
        '买刚出炉的面包和草莓小蛋糕，泡一壶香喷喷的红茶，和大家一起晒太阳聊天吧！',
      checklist: [
        { id: 'bk1', text: '招牌红豆面包 & 草莓奶油蛋糕', done: true },
        { id: 'bk2', text: '大吉岭红茶包与热牛奶', done: false },
        { id: 'bk3', text: '带上相机记录开心的下午', done: false },
      ],
      categoryId: 'todo',
      tags: ['下午茶', '好心情'],
      paperColor: 'peach',
      paperPattern: 'dots',
      washiTape: 'matcha-gingham',
      stickerId: 'cake',
      pinned: false,
      createdAt: yesterday,
      updatedAt: hourAgo,
    },
    {
      id: 'seed-light-orbs',
      title: '收集每天的温暖微光',
      content:
        '每收获一份小小的幸福，夜空里就会多亮起一点星光。\n睡前记下一件今天值得感恩的小事吧 ~',
      checklist: [
        { id: 'lo1', text: '睡前听完一段轻柔的音乐早点入睡', done: false },
        { id: 'lo2', text: '记下今天最开心的一件小事', done: false },
      ],
      categoryId: 'idea',
      tags: ['睡前小记', '小确幸'],
      paperColor: 'lavender',
      paperPattern: 'grid',
      washiTape: 'lavender-hearts',
      stickerId: 'spark',
      reminderAt: todayEvening.toISOString(),
      pinned: false,
      createdAt: yesterday,
      updatedAt: yesterday,
    },
  ];
}
