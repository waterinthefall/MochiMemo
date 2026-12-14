import React from 'react';

interface ConfettiBurstProps {
  active: boolean;
}

const PARTICLES = [
  { tx: '-26px', ty: '-22px', color: '#FF7A9A', size: 7 },
  { tx: '24px', ty: '-24px', color: '#FFD166', size: 8 },
  { tx: '-30px', ty: '8px', color: '#7ED487', size: 6 },
  { tx: '30px', ty: '6px', color: '#8FB5FF', size: 7 },
  { tx: '0px', ty: '-30px', color: '#C9A8FF', size: 7 },
  { tx: '-14px', ty: '-28px', color: '#FFA87A', size: 5 },
  { tx: '15px', ty: '-26px', color: '#FF9EB5', size: 6 },
];

export const ConfettiBurst: React.FC<ConfettiBurstProps> = ({ active }) => {
  if (!active) return null;
  return (
    <span className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible">
      {PARTICLES.map((p, idx) => (
        <span
          key={idx}
          className="animate-sparkle-pop absolute rounded-full"
          style={
            {
              width: p.size,
              height: p.size,
              backgroundColor: p.color,
              '--tx': p.tx,
              '--ty': p.ty,
            } as React.CSSProperties
          }
        />
      ))}
    </span>
  );
};
