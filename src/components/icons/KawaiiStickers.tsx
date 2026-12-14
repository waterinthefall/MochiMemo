import React from 'react';
import { useAnimeWorld } from '../../context/AnimeWorldContext';
import type { AnimeWorldId, StickerId } from '../../types/memo';

interface KawaiiStickerProps {
  id: StickerId;
  world?: AnimeWorldId;
  size?: number;
  className?: string;
}

const INK = '#593E38';

export const KawaiiSticker: React.FC<KawaiiStickerProps> = ({
  id,
  world,
  size = 28,
  className = '',
}) => {
  const ctxWorld = useAnimeWorld();
  const activeWorld = world ?? ctxWorld;

  const renderKonIcon = () => {
    switch (id) {
      // 1. 吨酱小龟 (Ton-chan the Light Music Club turtle!)
      case 'mochi':
        return (
          <>
            <path d="M8 33 C8 19, 15 14, 24 14 C33 14, 39 19, 39 33 Z" fill="#7CC985" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M13 27 H34" stroke="#4F9E59" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="37" cy="25" r="6.5" fill="#A9E3A6" stroke={INK} strokeWidth="2.4" />
            <circle cx="38.5" cy="23.8" r="1.4" fill={INK} />
            <circle cx="40.8" cy="26.5" r="1.3" fill="#FF8DA9" />
            <ellipse cx="15" cy="35" rx="4.2" ry="2.2" fill="#A9E3A6" stroke={INK} strokeWidth="2.2" />
            <ellipse cx="30" cy="35" rx="4.2" ry="2.2" fill="#A9E3A6" stroke={INK} strokeWidth="2.2" />
          </>
        );
      // 2. 樱高樱花校徽 (Sakuragaoka High Emblem)
      case 'sakura':
        return (
          <>
            {[0, 72, 144, 216, 288].map((deg) => (
              <path
                key={deg}
                d="M24 24 C18.5 16, 19.5 7.5, 22.8 9.5 L24 11.5 L25.2 9.5 C28.5 7.5, 29.5 16, 24 24 Z"
                transform={`rotate(${deg} 24 24)`}
                fill="#FF9EB5"
                stroke={INK}
                strokeWidth="2.1"
                strokeLinejoin="round"
              />
            ))}
            <circle cx="24" cy="24" r="5" fill="#FFD447" stroke={INK} strokeWidth="2" />
          </>
        );
      // 3. 心形吉他拨片 (HTT Heart Guitar Pick)
      case 'star':
        return (
          <>
            <path
              d="M24 41 C14 33, 9 23, 12 15 C14.5 9.5, 21 10, 24 14.5 C27 10, 33.5 9.5, 36 15 C39 23, 34 33, 24 41 Z"
              fill="#FF7892"
              stroke={INK}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <path d="M24 21 L25.6 24.5 L29.5 25 L26.6 27.6 L27.3 31.4 L24 29.5 L20.7 31.4 L21.4 27.6 L18.5 25 L22.4 24.5 Z" fill="#FFF3B0" />
          </>
        );
      // 4. 律的架子鼓棒 (Ritsu's Crossed Drumsticks & Star)
      case 'spark':
        return (
          <>
            <line x1="10" y1="37" x2="36" y2="11" stroke="#E5A25D" strokeWidth="4.2" strokeLinecap="round" />
            <line x1="10" y1="37" x2="36" y2="11" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
            <line x1="38" y1="37" x2="12" y2="11" stroke="#E5A25D" strokeWidth="4.2" strokeLinecap="round" />
            <line x1="38" y1="37" x2="12" y2="11" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="36.5" cy="10.5" r="2.6" fill="#FFE08A" stroke={INK} strokeWidth="1.8" />
            <circle cx="11.5" cy="10.5" r="2.6" fill="#FFE08A" stroke={INK} strokeWidth="1.8" />
            <path d="M24 6 L25.5 9.5 L29 11 L25.5 12.5 L24 16 L22.5 12.5 L19 11 L22.5 9.5 Z" fill="#FFD166" />
          </>
        );
      // 5. 下午茶草莓蛋糕 (HTT Strawberry Shortcake)
      case 'cake':
        return (
          <>
            <path d="M9 23 L34 15 L39 23 V38 H9 Z" fill="#FFF6DE" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M9 30 H39" stroke="#FF8DA9" strokeWidth="4.2" />
            <path d="M9 23 L34 15 L39 23 C35 24.5, 31 22.5, 26 24.5 C21 26.5, 16 23.5, 9 24.5 Z" fill="#FFFFFF" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="24" cy="13.5" r="4.6" fill="#F05470" stroke={INK} strokeWidth="2.2" />
            <path d="M24 9 Q26 6.5 28 7.5" stroke="#6DBE76" strokeWidth="2.2" strokeLinecap="round" />
          </>
        );
      // 6. 琴吹紬的琴键 (Mugi's Keyboard)
      case 'bunny':
        return (
          <>
            <rect x="8" y="13" width="32" height="23" rx="4" fill="#FFFFFF" stroke={INK} strokeWidth="2.6" />
            <line x1="16" y1="13" x2="16" y2="36" stroke={INK} strokeWidth="2" />
            <line x1="24" y1="13" x2="24" y2="36" stroke={INK} strokeWidth="2" />
            <line x1="32" y1="13" x2="32" y2="36" stroke={INK} strokeWidth="2" />
            <rect x="13.5" y="13" width="4.8" height="13" rx="1" fill={INK} />
            <rect x="21.5" y="13" width="4.8" height="13" rx="1" fill={INK} />
            <rect x="29.5" y="13" width="4.8" height="13" rx="1" fill={INK} />
          </>
        );
      // 7. 轻飘飘棉花糖 (Fuwa Fuwa Marshmallow)
      case 'cloud':
        return (
          <>
            <rect x="11" y="13" width="26" height="23" rx="9" fill="#FFEAF1" stroke={INK} strokeWidth="2.5" />
            <ellipse cx="24" cy="16" rx="10" ry="3" fill="#FFFFFF" />
            <circle cx="19.5" cy="25" r="1.7" fill={INK} />
            <circle cx="28.5" cy="25" r="1.7" fill={INK} />
            <path d="M22.2 28 Q24 30 25.8 28" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
          </>
        );
      // 8. 戴唯双发夹的小熊 (Yui's Hairpin Bear)
      case 'bear':
        return (
          <>
            <circle cx="14" cy="16" r="5.5" fill="#D9A37C" stroke={INK} strokeWidth="2.5" />
            <circle cx="34" cy="16" r="5.5" fill="#D9A37C" stroke={INK} strokeWidth="2.5" />
            <circle cx="24" cy="28" r="13" fill="#D9A37C" stroke={INK} strokeWidth="2.6" />
            <rect x="27" y="17" width="8" height="2.6" rx="1.2" transform="rotate(15 27 17)" fill="#FFD447" stroke={INK} strokeWidth="1.4" />
            <rect x="28" y="20.5" width="8" height="2.6" rx="1.2" transform="rotate(15 28 20.5)" fill="#FFD447" stroke={INK} strokeWidth="1.4" />
            <ellipse cx="24" cy="32" rx="5.5" ry="4" fill="#FFF1E0" />
            <circle cx="19" cy="26" r="1.9" fill={INK} />
            <circle cx="29" cy="26" r="1.9" fill={INK} />
            <ellipse cx="24" cy="30.5" rx="1.9" ry="1.3" fill={INK} />
          </>
        );
      // 9. 轻音部手写乐谱 (HTT Sheet Music Notebook)
      case 'book':
        return (
          <>
            <rect x="10" y="9" width="28" height="31" rx="4" fill="#FFF8E8" stroke={INK} strokeWidth="2.5" />
            <path d="M15 18 H33 M15 23 H33 M15 28 H33" stroke="#CBB7A4" strokeWidth="1.6" />
            <circle cx="21" cy="27" r="2.5" fill="#F0647A" stroke={INK} strokeWidth="1.8" />
            <path d="M23 27 V16 L30 14 V25" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="28" cy="25" r="2.5" fill="#F0647A" stroke={INK} strokeWidth="1.8" />
          </>
        );
      // 10. 平泽唯的吉太 (Yui's Cherry Sunburst Guitar "Giita"!)
      case 'music':
        return (
          <>
            <line x1="25" y1="23" x2="38" y2="10" stroke={INK} strokeWidth="4" strokeLinecap="round" />
            <circle cx="38.5" cy="9.5" r="2.8" fill="#D98B3A" stroke={INK} strokeWidth="2" />
            <path
              d="M14 25 C17 21, 21 22, 23 20 C26 18, 30 22, 28 25 C26 27, 27 31, 23 35 C18 40, 11 38, 10 33 C9 29, 11 27, 14 25 Z"
              fill="#EE8B3A"
              stroke={INK}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <circle cx="18.5" cy="31" r="4" fill="#FFD87A" />
            <line x1="17" y1="32.5" x2="21" y2="28.5" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          </>
        );
      // 11. 毕业纪念信 (Tenshi ni Furetayo Ribbon Letter)
      case 'letter':
        return (
          <>
            <rect x="8" y="14" width="32" height="23" rx="5" fill="#FFF7FA" stroke={INK} strokeWidth="2.6" />
            <path d="M10 16 L24 27 L38 16" stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M20 25 L24 27.5 L20 30 Z M28 25 L24 27.5 L28 30 Z" fill="#E84A67" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
          </>
        );
      // 12. 梓喵猫耳发箍 (Azunyan Nekomimi Headband!)
      case 'cat':
        return (
          <>
            <path d="M11 36 C11 21, 37 21, 37 36" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
            <path d="M12 27 L10 12 L21 20 Z" fill="#FFF6F8" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M13.5 24 L12.5 16 L18.5 20.5 Z" fill="#FF8FA8" />
            <path d="M36 27 L38 12 L27 20 Z" fill="#FFF6F8" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M34.5 24 L35.5 16 L29.5 20.5 Z" fill="#FF8FA8" />
          </>
        );
      // 13. 被紬大小姐抢走的草莓
      case 'strawberry':
        return (
          <>
            <path d="M24 42 C14 38, 10 26, 13 18 C15 13, 33 13, 35 18 C38 26, 34 38, 24 42 Z" fill="#F25C78" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M16 15 C19 10, 22 12, 24 9 C26 12, 29 10, 32 15 C28 17, 20 17, 16 15 Z" fill="#7ED487" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="19" cy="25" r="1.7" fill={INK} />
            <circle cx="29" cy="25" r="1.7" fill={INK} />
            <circle cx="24" cy="30" r="2.2" fill="#FFF0F5" stroke={INK} strokeWidth="1.7" />
          </>
        );
      // 14. 放课后红茶杯 (HTT Afternoon Porcelain Teacup!)
      case 'boba':
        return (
          <>
            <ellipse cx="23" cy="38" rx="15" ry="3.5" fill="#FFE6EC" stroke={INK} strokeWidth="2.3" />
            <path d="M12 20 H34 C34 31, 29.5 36, 23 36 C16.5 36, 12 31, 12 20 Z" fill="#FFFDF9" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M34 22 C39 22, 39 30, 33 30" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
            <ellipse cx="23" cy="20" rx="11" ry="3.2" fill="#D97448" stroke={INK} strokeWidth="2.2" />
            <path d="M19 11 Q21 14 19 16 M26 10 Q28 13 26 15" stroke="#E89E9E" strokeWidth="2" strokeLinecap="round" />
          </>
        );
      // 15. 吉他背袋琴包 (Guitar Gig Bag)
      case 'bag':
        return (
          <>
            <path d="M22 9 H26 L28 21 C33 23, 35 28, 34 34 C33 39, 29 41, 24 41 C19 41, 15 39, 14 34 C13 28, 15 23, 20 21 Z" fill="#6F86B8" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
            <rect x="20" y="29" width="8" height="6" rx="2" fill="#FFE394" stroke={INK} strokeWidth="2" />
          </>
        );
      // 16. 学园祭安可星夜 (School Festival Starry Encore)
      case 'moon':
        return (
          <>
            <path
              d="M30 35 C20 37, 12 29, 14 19 C15 14, 18.5 10.5, 23 9.5 C19.5 14.5, 20.5 22.5, 26 26.5 C29 28.8, 33 29, 36 27.5 C35 31.5, 33 34.2, 30 35 Z"
              fill="#FFE082"
              stroke={INK}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <text x="29" y="21" fill="#F0647A" fontSize="13" fontWeight="900" fontFamily="sans-serif">♪</text>
          </>
        );
    }
  };

  const renderClannadIcon = () => {
    switch (id) {
      case 'mochi':
        return (
          <>
            <path d="M23 16 C21 10, 16 7, 13 10" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
            <path d="M25 16 C27 10, 32 7, 35 10" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
            <path d="M8 33 C8 19, 15 15, 24 15 C33 15, 40 19, 40 33 C40 39, 34 42, 24 42 C14 42, 8 39, 8 33 Z" fill="#FFC8D6" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
            <line x1="20" y1="25" x2="20" y2="32" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
            <line x1="28" y1="25" x2="28" y2="32" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
            <ellipse cx="14.5" cy="33" rx="3.2" ry="1.9" fill="#FF8DA9" />
            <ellipse cx="33.5" cy="33" rx="3.2" ry="1.9" fill="#FF8DA9" />
          </>
        );
      case 'sakura':
        return (
          <>
            {[0, 72, 144, 216, 288].map((deg) => (
              <path
                key={deg}
                d="M24 24 C18.5 16, 19.5 7.5, 22.8 9.5 L24 11.5 L25.2 9.5 C28.5 7.5, 29.5 16, 24 24 Z"
                transform={`rotate(${deg} 24 24)`}
                fill="#FFC2D4"
                stroke={INK}
                strokeWidth="2.1"
                strokeLinejoin="round"
              />
            ))}
            <circle cx="24" cy="24" r="4.3" fill="#FFE680" stroke={INK} strokeWidth="2" />
          </>
        );
      case 'star':
        return (
          <>
            <path
              d="M24 6 C26.5 6, 28.2 15.2, 29.5 16.5 C31 17.8, 40.5 17.5, 41 19.8 C41.5 22.2, 33 26.8, 32.3 28.6 C31.6 30.4, 35.8 39.2, 33.8 40.6 C31.8 42, 25.5 34.8, 24 34.8 C22.5 34.8, 16.2 42, 14.2 40.6 C12.2 39.2, 16.4 30.4, 15.7 28.6 C15 26.8, 6.5 22.2, 7 19.8 C7.5 17.5, 17 17.8, 18.5 16.5 C19.8 15.2, 21.5 6, 24 6 Z"
              fill="#FFD57E"
              stroke={INK}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <circle cx="20.5" cy="23.5" r="1.7" fill={INK} />
            <circle cx="27.5" cy="23.5" r="1.7" fill={INK} />
            <path d="M22 27.2 Q24 29 26 27.2" stroke={INK} strokeWidth="1.9" strokeLinecap="round" />
            <circle cx="17" cy="26" r="1.6" fill="#FF9EB5" opacity="0.8" />
            <circle cx="31" cy="26" r="1.6" fill="#FF9EB5" opacity="0.8" />
          </>
        );
      case 'spark':
        return (
          <>
            <circle cx="24" cy="24" r="16" fill="#FFE8A3" opacity="0.38" />
            <circle cx="24" cy="24" r="11.5" fill="#FFF3C4" stroke="#E5B655" strokeWidth="2.2" />
            <circle cx="24" cy="24" r="6.8" fill="#FFFFFF" />
            <path d="M36 9 L37.3 12.2 L40.5 13.5 L37.3 14.8 L36 18 L34.7 14.8 L31.5 13.5 L34.7 12.2 Z" fill="#FFB3C6" />
            <path d="M11 31 L12 33.5 L14.5 34.5 L12 35.5 L11 38 L10 35.5 L7.5 34.5 L10 33.5 Z" fill="#FFD166" />
          </>
        );
      case 'cake':
        return (
          <>
            <path d="M9 31 C9 18, 15 13, 24 13 C33 13, 39 18, 39 31 C39 36.5, 33 39, 24 39 C15 39, 9 36.5, 9 31 Z" fill="#F5B971" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M11 33 C14 36.5, 34 36.5, 37 33" stroke="#FFE7C2" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="22" cy="20" r="1.3" fill={INK} />
            <circle cx="26" cy="20" r="1.3" fill={INK} />
            <circle cx="24" cy="17.5" r="1.3" fill={INK} />
            <circle cx="24" cy="22.5" r="1.3" fill={INK} />
            <path d="M18 28 Q24 31 30 28" stroke="#D8883B" strokeWidth="2" strokeLinecap="round" />
          </>
        );
      case 'bunny':
        return (
          <>
            <path d="M8 33 C8 19, 15 14, 24 14 C33 14, 40 19, 40 33 C40 39, 34 42, 24 42 C14 42, 8 39, 8 33 Z" fill="#FFF0A6" stroke={INK} strokeWidth="2.6" />
            <path d="M13 18 C16 14.5, 32 14.5, 35 18 C32 21, 27 20, 24 21 C21 20, 16 21, 13 18 Z" fill="#E5A14B" opacity="0.75" />
            <line x1="20" y1="25" x2="20" y2="32" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
            <line x1="28" y1="25" x2="28" y2="32" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
            <ellipse cx="14.5" cy="33" rx="3" ry="1.8" fill="#FF9EB5" />
            <ellipse cx="33.5" cy="33" rx="3" ry="1.8" fill="#FF9EB5" />
          </>
        );
      case 'cloud':
        return (
          <>
            <path d="M8 33 C8 19, 15 14, 24 14 C33 14, 40 19, 40 33 C40 39, 34 42, 24 42 C14 42, 8 39, 8 33 Z" fill="#C7E4FF" stroke={INK} strokeWidth="2.6" />
            <ellipse cx="17" cy="20" rx="3.8" ry="2" transform="rotate(-20 17 20)" fill="#FFFFFF" />
            <line x1="20" y1="25" x2="20" y2="32" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
            <line x1="28" y1="25" x2="28" y2="32" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
            <ellipse cx="14.5" cy="33" rx="3" ry="1.8" fill="#FF9EB5" />
            <ellipse cx="33.5" cy="33" rx="3" ry="1.8" fill="#FF9EB5" />
          </>
        );
      case 'bear':
        return (
          <>
            <path d="M12 19 L10 11 L18 14 Z" fill="#F7D3B5" stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />
            <path d="M36 19 L38 11 L30 14 Z" fill="#F7D3B5" stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />
            <ellipse cx="24" cy="28" rx="14.5" ry="12.5" fill="#FCE2CA" stroke={INK} strokeWidth="2.6" />
            <path d="M24 16 V20 M20 17 V20 M28 17 V20" stroke="#C98A5B" strokeWidth="2" strokeLinecap="round" />
            <circle cx="18" cy="26" r="2" fill={INK} />
            <circle cx="30" cy="26" r="2" fill={INK} />
            <ellipse cx="24" cy="31" rx="5.2" ry="3.6" fill="#FFB6C8" stroke={INK} strokeWidth="2" />
            <circle cx="22.3" cy="31" r="1" fill={INK} />
            <circle cx="25.7" cy="31" r="1" fill={INK} />
          </>
        );
      case 'book':
        return (
          <>
            <rect x="11" y="8" width="26" height="32" rx="4.5" fill="#FFE0EA" stroke={INK} strokeWidth="2.5" />
            <path d="M16 8 V40" stroke={INK} strokeWidth="2.2" />
            <circle cx="26.5" cy="20" r="4.5" fill="#FF94B2" stroke={INK} strokeWidth="1.9" />
            <path d="M21 30 H32 M22 34 H30" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          </>
        );
      case 'music':
        return (
          <>
            <path d="M20 34 V13 L36 10 V30" stroke={INK} strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M20 18 L36 15" stroke={INK} strokeWidth="2.4" />
            <ellipse cx="15.5" cy="35" rx="5.5" ry="4.2" fill="#FFC4D4" stroke={INK} strokeWidth="2.4" />
            <ellipse cx="31.5" cy="31" rx="5.5" ry="4.2" fill="#FFE394" stroke={INK} strokeWidth="2.4" />
          </>
        );
      case 'letter':
        return (
          <>
            <rect x="8" y="14" width="32" height="23" rx="5" fill="#FFF5F8" stroke={INK} strokeWidth="2.6" />
            <path d="M10 16 L24 27 L38 16" stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="24" cy="26" r="4" fill="#FF85A6" stroke={INK} strokeWidth="1.8" />
          </>
        );
      case 'cat':
        return (
          <>
            <path d="M12 22 L14 10 L21 16 L27 16 L34 10 L36 22 C39 27, 38 38, 24 40 C10 38, 9 27, 12 22 Z" fill="#FFE6B8" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
            <circle cx="19" cy="26" r="2" fill={INK} />
            <circle cx="29" cy="26" r="2" fill={INK} />
            <ellipse cx="15" cy="30" rx="2.6" ry="1.6" fill="#FF9EB5" />
            <ellipse cx="33" cy="30" rx="2.6" ry="1.6" fill="#FF9EB5" />
            <path d="M21 29 Q22.5 31.5 24 29.5 Q25.5 31.5 27 29" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          </>
        );
      case 'strawberry':
        return (
          <>
            <path d="M24 42 C14 38, 10 26, 13 18 C15 13, 33 13, 35 18 C38 26, 34 38, 24 42 Z" fill="#FF85A1" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M16 15 C19 10, 22 12, 24 9 C26 12, 29 10, 32 15 C28 17, 20 17, 16 15 Z" fill="#7ED487" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="19" cy="25" r="1.7" fill={INK} />
            <circle cx="29" cy="25" r="1.7" fill={INK} />
            <path d="M22 28 Q24 30.5 26 28" stroke={INK} strokeWidth="1.9" strokeLinecap="round" />
          </>
        );
      case 'boba':
        return (
          <>
            <path d="M10 22 H38 C38 34, 32 40, 24 40 C16 40, 10 34, 10 22 Z" fill="#E87A84" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
            <ellipse cx="24" cy="22" rx="14" ry="4.5" fill="#A34852" stroke={INK} strokeWidth="2.4" />
            <rect x="20" y="19" width="8" height="5" rx="2" fill="#FFFDF7" stroke={INK} strokeWidth="1.8" />
            <path d="M18 11 Q20 14 18 16 M25 10 Q27 13 25 15" stroke="#D4A59A" strokeWidth="2" strokeLinecap="round" />
          </>
        );
      case 'bag':
        return (
          <>
            <ellipse cx="28" cy="14" rx="5" ry="7" transform="rotate(18 28 14)" fill="#F5B971" stroke={INK} strokeWidth="2.3" />
            <path d="M12 18 H36 L34.5 39 C34.3 40.5, 33 41.5, 31.5 41.5 H16.5 C15 41.5, 13.7 40.5, 13.5 39 Z" fill="#F3DEC0" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M24 31 C21.5 29, 20 27, 21.8 25.5 C23 24.5, 24 25.8, 24 26.3 C24 25.8, 25 24.5, 26.2 25.5 C28 27, 26.5 29, 24 31 Z" fill="#F4799B" />
          </>
        );
      case 'moon':
        return (
          <>
            <path
              d="M31 35 C21 37, 13 29, 15 19 C16 14, 19.5 10.5, 24 9.5 C20.5 14.5, 21.5 22.5, 27 26.5 C30 28.8, 34 29, 37 27.5 C36 31.5, 34 34.2, 31 35 Z"
              fill="#FFE599"
              stroke={INK}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <circle cx="34" cy="15" r="4" fill="#FFF3B0" opacity="0.6" />
            <circle cx="34" cy="15" r="2.2" fill="#FFFFFF" />
          </>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      {activeWorld === 'k-on' ? renderKonIcon() : renderClannadIcon()}
    </svg>
  );
};
