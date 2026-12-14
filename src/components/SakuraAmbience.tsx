import React from 'react';
import type { AnimeWorldId } from '../types/memo';

interface SakuraAmbienceProps {
  enabled: boolean;
  isDark: boolean;
  world: AnimeWorldId;
}

const PETALS = [
  { left: '8%', delay: '0s', duration: '9.5s', size: 13 },
  { left: '26%', delay: '2.4s', duration: '11s', size: 10 },
  { left: '48%', delay: '4.8s', duration: '10s', size: 12 },
  { left: '68%', delay: '1.3s', duration: '12s', size: 11 },
  { left: '86%', delay: '3.7s', duration: '9.8s', size: 13 },
];

const LIGHT_ORBS = [
  { left: '12%', delay: '0s', duration: '8.5s', size: 11 },
  { left: '34%', delay: '2.1s', duration: '10.2s', size: 14 },
  { left: '56%', delay: '4.2s', duration: '9.2s', size: 9 },
  { left: '75%', delay: '1.4s', duration: '11.4s', size: 13 },
  { left: '90%', delay: '3.3s', duration: '8.8s', size: 10 },
];

const MUSIC_NOTES = [
  { left: '9%', delay: '0s', duration: '9.5s', symbol: '♪', color: '#F0647A', size: 14 },
  { left: '29%', delay: '2.2s', duration: '11s', symbol: '♫', color: '#EE8B3A', size: 13 },
  { left: '51%', delay: '4.4s', duration: '10.4s', symbol: '♪', color: '#5B8DEF', size: 14 },
  { left: '72%', delay: '1.5s', duration: '11.8s', symbol: '☆', color: '#F5B841', size: 13 },
  { left: '88%', delay: '3.5s', duration: '9.8s', symbol: '♫', color: '#F0647A', size: 13 },
];

export const SakuraAmbience: React.FC<SakuraAmbienceProps> = ({
  enabled,
  isDark,
  world,
}) => {
  if (!enabled) return null;

  if (world === 'k-on') {
    return (
      <div
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
        aria-hidden="true"
      >
        {MUSIC_NOTES.map((n, idx) => (
          <span
            key={idx}
            className={`${
              isDark ? 'animate-orb-rise bottom-0' : 'animate-sakura-fall -top-5'
            } absolute select-none font-extrabold opacity-60`}
            style={{
              left: n.left,
              fontSize: n.size,
              color: isDark ? '#FFD88A' : n.color,
              animationDelay: n.delay,
              animationDuration: n.duration,
              textShadow: isDark ? '0 0 8px rgba(255, 198, 130, 0.7)' : 'none',
            }}
          >
            {n.symbol}
          </span>
        ))}
      </div>
    );
  }

  if (isDark) {
    // CLANNAD Illusionary World rising warm Light Orbs (光玉)
    return (
      <div
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
        aria-hidden="true"
      >
        {LIGHT_ORBS.map((orb, idx) => (
          <span
            key={idx}
            className="animate-orb-rise absolute bottom-0 rounded-full"
            style={{
              left: orb.left,
              width: orb.size,
              height: orb.size,
              animationDelay: orb.delay,
              animationDuration: orb.duration,
              background:
                'radial-gradient(circle, rgba(255,252,230,0.95) 0%, rgba(255,209,150,0.55) 50%, rgba(255,158,184,0) 100%)',
              boxShadow: '0 0 10px rgba(255, 226, 154, 0.65)',
            }}
          />
        ))}
      </div>
    );
  }

  // CLANNAD Spring School Hill drifting Sakura Petals
  return (
    <div
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
      aria-hidden="true"
    >
      {PETALS.map((p, idx) => (
        <svg
          key={idx}
          width={p.size}
          height={p.size}
          viewBox="0 0 20 20"
          fill="none"
          className="animate-sakura-fall absolute -top-4 opacity-70"
          style={{
            left: p.left,
            animationDelay: p.delay,
            animationDuration: p.duration,
          }}
        >
          <path
            d="M10 18 C4 14, 2 7, 6 4 C8 2.8, 9.5 4.5, 10 6 C10.5 4.5, 12 2.8, 14 4 C18 7, 16 14, 10 18 Z"
            fill="#FFB6C9"
          />
        </svg>
      ))}
    </div>
  );
};
