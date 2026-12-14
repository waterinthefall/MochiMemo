import React from 'react';
import type { WashiTapeStyle } from '../types/memo';

interface WashiTapeProps {
  style: WashiTapeStyle;
  className?: string;
}

function getTapeBackground(style: WashiTapeStyle): React.CSSProperties {
  switch (style) {
    case 'strawberry-dots':
      return {
        backgroundColor: '#FFB8CA',
        backgroundImage:
          'radial-gradient(rgba(255,255,255,0.8) 2.2px, transparent 2.2px)',
        backgroundSize: '12px 12px',
      };
    case 'matcha-gingham':
      return {
        backgroundColor: '#BCE6C2',
        backgroundImage:
          'linear-gradient(90deg, rgba(255,255,255,0.45) 50%, transparent 50%), linear-gradient(rgba(255,255,255,0.45) 50%, transparent 50%)',
        backgroundSize: '12px 12px',
      };
    case 'sky-stripes':
      return {
        backgroundColor: '#B3D7FF',
        backgroundImage:
          'repeating-linear-gradient(-45deg, rgba(255,255,255,0.5) 0 5px, transparent 5px 10px)',
      };
    case 'star-candy':
      return {
        backgroundColor: '#FFE18C',
        backgroundImage:
          'radial-gradient(#FF9EB5 1.8px, transparent 1.8px), radial-gradient(#FFFFFF 1.8px, transparent 1.8px)',
        backgroundPosition: '0 0, 7px 6px',
        backgroundSize: '14px 12px',
      };
    case 'lavender-hearts':
      return {
        backgroundColor: '#D6C2FF',
        backgroundImage:
          'repeating-linear-gradient(90deg, rgba(255,255,255,0.45) 0 6px, transparent 6px 14px)',
      };
    default:
      return {};
  }
}

export const WashiTape: React.FC<WashiTapeProps> = ({ style, className = '' }) => {
  if (style === 'none') return null;
  return (
    <div
      className={`washi-strip pointer-events-none select-none ${className}`}
      style={getTapeBackground(style)}
      aria-hidden="true"
    />
  );
};
