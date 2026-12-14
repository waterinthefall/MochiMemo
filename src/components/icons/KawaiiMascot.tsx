import React from 'react';
import { useAnimeWorld } from '../../context/AnimeWorldContext';
import type { AnimeWorldId, MascotMood } from '../../types/memo';

interface KawaiiMascotProps {
  mood?: MascotMood;
  world?: AnimeWorldId;
  size?: number;
  squishing?: boolean;
  singing?: boolean;
  className?: string;
}

const INK = '#593E38';

export const KawaiiMascot: React.FC<KawaiiMascotProps> = ({
  mood = 'happy',
  world,
  size = 68,
  squishing = false,
  singing = false,
  className = '',
}) => {
  const ctxWorld = useAnimeWorld();
  const activeWorld = world ?? ctxWorld;
  const effectiveMood: MascotMood = singing ? 'excited' : mood;

  if (activeWorld === 'k-on') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 128 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${
          squishing ? 'animate-mochi-squish' : 'animate-mochi-float'
        } select-none ${className}`}
        aria-hidden="true"
      >
        {/* Ground shadow */}
        <ellipse cx="64" cy="108" rx="46" ry="6.5" fill="rgba(128, 72, 78, 0.14)" />

        {/* Floating music notes */}
        <text
          x="12"
          y="33"
          fill="#F0647A"
          fontSize="16"
          fontWeight="900"
          fontFamily="sans-serif"
        >
          ♪
        </text>
        <text
          x="104"
          y="30"
          fill="#EE8B3A"
          fontSize="15"
          fontWeight="900"
          fontFamily="sans-serif"
        >
          ♫
        </text>

        {/* Azunyan Cat Ears Headband + Plush Kitty Head */}
        <path
          d="M27 50 L22 21 L47 34 Z"
          fill="#FFF8F3"
          stroke={INK}
          strokeWidth="3.8"
          strokeLinejoin="round"
        />
        <path d="M29 44 L26 27 L42 35 Z" fill="#FFA8BA" />
        <path
          d="M93 50 L98 21 L73 34 Z"
          fill="#FFF8F3"
          stroke={INK}
          strokeWidth="3.8"
          strokeLinejoin="round"
        />
        <path d="M91 44 L94 27 L78 35 Z" fill="#FFA8BA" />

        {/* Kitty Body & Head */}
        <path
          d="M23 73 C23 44, 38 32, 60 32 C82 32, 97 44, 97 73 C97 94, 83 103, 60 103 C37 103, 23 94, 23 73 Z"
          fill="#FFFDF9"
          stroke={INK}
          strokeWidth="4"
          strokeLinejoin="round"
        />

        {/* Yui Hirasawa's Iconic Twin Yellow Hairpins! (平泽唯双黄一字发夹) */}
        <g transform="translate(68, 39) rotate(18)">
          <rect
            x="0"
            y="0"
            width="15"
            height="4.4"
            rx="2.2"
            fill="#FFD447"
            stroke={INK}
            strokeWidth="2"
          />
          <rect
            x="1.5"
            y="6.2"
            width="15"
            height="4.4"
            rx="2.2"
            fill="#FFD447"
            stroke={INK}
            strokeWidth="2"
          />
        </g>

        {/* Rosy Cheeks */}
        <ellipse cx="38" cy="72" rx="7.5" ry="4.5" fill="#FF9EB5" opacity="0.8" />
        <ellipse cx="82" cy="72" rx="7.5" ry="4.5" fill="#FF9EB5" opacity="0.8" />

        {/* Eyes & Mouth by mood */}
        {effectiveMood === 'sleepy' ? (
          <>
            <path d="M41 64 Q47 68 53 64" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
            <path d="M67 64 Q73 68 79 64" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
          </>
        ) : effectiveMood === 'excited' || effectiveMood === 'proud' ? (
          <>
            <path d="M41 65 Q47 57 53 65" stroke={INK} strokeWidth="3.6" strokeLinecap="round" />
            <path d="M67 65 Q73 57 79 65" stroke={INK} strokeWidth="3.6" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="46" cy="63" r="4.6" fill={INK} />
            <circle cx="44.5" cy="61.4" r="1.7" fill="#FFFFFF" />
            <circle cx="74" cy="63" r="4.6" fill={INK} />
            <circle cx="72.5" cy="61.4" r="1.7" fill="#FFFFFF" />
          </>
        )}

        {/* Cute Cat "ω" Mouth */}
        {effectiveMood === 'excited' ? (
          <path
            d="M54 69 Q60 79 66 69 Z"
            fill="#FF7E98"
            stroke={INK}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
        ) : (
          <path
            d="M54 69 Q57 73 60 69.5 Q63 73 66 69"
            stroke={INK}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Sakuragaoka High Red Ribbon & HTT Pink Guitar Pick */}
        <path
          d="M52 82 L60 87 L52 92 Z M68 82 L60 87 L68 92 Z"
          fill="#E84A67"
          stroke={INK}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <circle cx="60" cy="87" r="3" fill="#FF85A1" stroke={INK} strokeWidth="2.2" />

        {/* Mini Pet Turtle: Ton-chan (吨酱 トンちゃん) snuggled on bottom-right! */}
        <g transform="translate(79, 73)">
          {/* Green shell */}
          <path
            d="M4 25 C4 13, 12 8, 22 8 C32 8, 39 13, 39 25 Z"
            fill="#7CC985"
            stroke={INK}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M10 21 H33" stroke="#53A35E" strokeWidth="2.2" strokeLinecap="round" />
          {/* Cute turtle head with pig-nose */}
          <circle cx="37" cy="19" r="7.2" fill="#A9E3A6" stroke={INK} strokeWidth="2.8" />
          <circle cx="38.5" cy="17.5" r="1.5" fill={INK} />
          <circle cx="41.5" cy="20.5" r="1.2" fill="#FF8DA9" />
          {/* Tiny flippers */}
          <ellipse cx="12" cy="27" rx="4.5" ry="2.5" fill="#A9E3A6" stroke={INK} strokeWidth="2.3" />
          <ellipse cx="30" cy="27" rx="4.5" ry="2.5" fill="#A9E3A6" stroke={INK} strokeWidth="2.3" />
        </g>
      </svg>
    );
  }

  // Default: CLANNAD — Nagisa's Twin-Ahoge Sakura Dango & Dango Daikazoku
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${
        squishing ? 'animate-mochi-squish' : 'animate-mochi-float'
      } select-none ${className}`}
      aria-hidden="true"
    >
      {/* Warm soft shadow under the Dango Family */}
      <ellipse cx="64" cy="108" rx="48" ry="6.5" fill="rgba(128, 79, 85, 0.14)" />

      {/* Glowing CLANNAD Light Orb (光玉) floating top-left */}
      <circle cx="17" cy="30" r="7.5" fill="#FFF3B0" opacity="0.45" />
      <circle cx="17" cy="30" r="4" fill="#FFFDF0" />

      {/* Little Sakura Petal drifting top-right */}
      <path
        d="M108 24 C104 19, 109 15, 112 19 C115 15, 120 19, 116 24 C113 27, 111 27, 108 24 Z"
        fill="#FFB4C8"
      />

      {/* Left Mini Sibling: Butter-Yellow Yaki-Dango */}
      <g transform="translate(4, 6)">
        <path
          d="M8 79 C8 60, 18 51, 31 51 C44 51, 52 60, 52 79 C52 89, 44 93, 30 93 C16 93, 8 89, 8 79 Z"
          fill="#FFF0A8"
          stroke={INK}
          strokeWidth="3.4"
          strokeLinejoin="round"
        />
        <line
          x1="23"
          y1="67"
          x2="23"
          y2="75"
          stroke={INK}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <line
          x1="33"
          y1="67"
          x2="33"
          y2="75"
          stroke={INK}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <ellipse cx="17" cy="77" rx="4" ry="2.3" fill="#FFA6BE" opacity="0.75" />
      </g>

      {/* Right Mini Sibling: Sky-Blue An-Dango */}
      <g transform="translate(68, 6)">
        <path
          d="M4 79 C4 60, 14 51, 27 51 C40 51, 48 60, 48 79 C48 89, 40 93, 26 93 C12 93, 4 89, 4 79 Z"
          fill="#C6E4FF"
          stroke={INK}
          strokeWidth="3.4"
          strokeLinejoin="round"
        />
        <line
          x1="23"
          y1="67"
          x2="23"
          y2="75"
          stroke={INK}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <line
          x1="33"
          y1="67"
          x2="33"
          y2="75"
          stroke={INK}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <ellipse cx="39" cy="77" rx="4" ry="2.3" fill="#FFA6BE" opacity="0.75" />
      </g>

      {/* Furukawa Nagisa's Iconic Twin Antenna Ahoge (双触角呆毛) */}
      <path
        d="M62 39 C58 23, 45 14, 37 21 C44 21, 53 27, 58 39"
        fill="#F48FB1"
        stroke={INK}
        strokeWidth="3.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M66 39 C70 23, 83 14, 91 21 C84 21, 75 27, 70 39"
        fill="#F48FB1"
        stroke={INK}
        strokeWidth="3.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Center Hero: Nagisa's Plump Sakura-Pink Dango */}
      <path
        d="M23 80 C23 51, 39 38, 64 38 C89 38, 105 51, 105 80 C105 97, 90 104, 64 104 C38 104, 23 97, 23 80 Z"
        fill="#FFD0DC"
        stroke={INK}
        strokeWidth="4"
        strokeLinejoin="round"
      />

      <path
        d="M29 89 C35 98, 48 101, 64 101 C80 101, 93 98, 99 89 C89 95, 77 97, 64 97 C51 97, 39 95, 29 89 Z"
        fill="#F8B5C7"
      />

      <ellipse
        cx="43"
        cy="51"
        rx="7.5"
        ry="4"
        transform="rotate(-22 43 51)"
        fill="#FFF5F8"
      />

      <ellipse cx="41" cy="79" rx="8.5" ry="5" fill="#FF8DA9" opacity="0.72" />
      <ellipse cx="87" cy="79" rx="8.5" ry="5" fill="#FF8DA9" opacity="0.72" />

      {effectiveMood === 'sleepy' ? (
        <>
          <path
            d="M47 70 Q53 74 59 70"
            stroke={INK}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M69 70 Q75 74 81 70"
            stroke={INK}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <text
            x="96"
            y="38"
            fill="#9E87D8"
            fontSize="13"
            fontWeight="800"
            fontFamily="sans-serif"
          >
            zZ
          </text>
        </>
      ) : effectiveMood === 'excited' || effectiveMood === 'proud' ? (
        <>
          <path
            d="M47 71 Q53 62 59 71"
            stroke={INK}
            strokeWidth="3.8"
            strokeLinecap="round"
          />
          <path
            d="M69 71 Q75 62 81 71"
            stroke={INK}
            strokeWidth="3.8"
            strokeLinecap="round"
          />
          {singing ? (
            <text
              x="96"
              y="40"
              fill="#F4799B"
              fontSize="17"
              fontWeight="900"
              fontFamily="sans-serif"
            >
              ♪
            </text>
          ) : (
            <path
              d="M101 34 L103 39 L108 41 L103 43 L101 48 L99 43 L94 41 L99 39 Z"
              fill="#FFD166"
            />
          )}
        </>
      ) : effectiveMood === 'shy' ? (
        <>
          <line x1="54" y1="62" x2="54" y2="74" stroke={INK} strokeWidth="3.8" strokeLinecap="round" />
          <line x1="74" y1="62" x2="74" y2="74" stroke={INK} strokeWidth="3.8" strokeLinecap="round" />
          <path d="M37 79 L41 77 M41 81 L45 79" stroke="#E55A7C" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M83 79 L87 77 M87 81 L91 79" stroke="#E55A7C" strokeWidth="1.9" strokeLinecap="round" />
        </>
      ) : (
        <>
          <line x1="54" y1="61" x2="54" y2="74" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <line x1="74" y1="61" x2="74" y2="74" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        </>
      )}

      {effectiveMood === 'writing' && (
        <g transform="translate(88 68) rotate(24)">
          <rect x="0" y="0" width="8.5" height="23" rx="3" fill="#FF9EB5" stroke={INK} strokeWidth="2.5" />
          <polygon points="0,23 8.5,23 4.25,30" fill="#FFE2B3" stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
};
