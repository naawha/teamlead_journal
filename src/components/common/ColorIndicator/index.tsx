import React from 'react';
import { Box } from '@mantine/core';

interface ColorIndicatorProps {
  color:
    | 'gold'
    | 'silver'
    | 'bronze'
    | 'brown'
    | 'diamond'
    | 'green'
    | 'yellow'
    | 'red'
    | 'black';
  size?: number;
}

const COLORS = {
  gold: {
    background:
      'linear-gradient(135deg, #ffd700 0%, #ffed4e 50%, #ffd700 100%)',
    boxShadow: 'none',
    borderRadius: '50%',
  },
  silver: {
    background:
      'linear-gradient(135deg, #c0c0c0 0%, #e8e8e8 50%, #c0c0c0 100%)',
    boxShadow: 'none',
    borderRadius: '50%',
  },
  bronze: {
    background:
      'linear-gradient(135deg, #cd7f32 0%, #daa520 50%, #cd7f32 100%)',
    boxShadow: 'none',
    borderRadius: '50%',
  },
  diamond: {
    background: `
      radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.8) 0%, transparent 50%),
      radial-gradient(circle at 70% 70%, rgba(255, 255, 255, 0.6) 0%, transparent 50%),
      radial-gradient(circle at 50% 50%, rgba(0, 255, 255, 0.3) 0%, transparent 70%),
      linear-gradient(135deg, #40e0d0 0%, #00ced1 50%, #20b2aa 100%)
    `,
    boxShadow:
      '0 0 10px rgba(64, 224, 208, 0.6), 0 0 20px rgba(64, 224, 208, 0.4)',
    borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', // Diamond shape
    clipPath:
      'polygon(50% 0%, 80% 20%, 100% 60%, 80% 100%, 20% 100%, 0% 60%, 20% 20%)',
  },
  brown: {
    background: '#8b4513',
    borderRadius: '0%', // Square
  },
  green: {
    background: '#22c55e',
    borderRadius: '0%', // Square
  },
  yellow: {
    background: '#eab308',
    borderRadius: '0%', // Square
  },
  red: {
    background: '#ef4444',
    borderRadius: '0%', // Square
  },
  black: {
    background: '#000000',
    borderRadius: '0%', // Square
  },
};

const ColorIndicator: React.FC<ColorIndicatorProps> = ({
  color,
  size = 12,
}) => {
  const colorStyle = COLORS[color];

  if (!colorStyle) {
    return (
      <Box
        style={{
          width: size,
          height: size,
          backgroundColor: '#ccc',
          borderRadius: '50%',
          border: '1px solid rgba(0, 0, 0, 0.1)',
          flexShrink: 0,
        }}
      />
    );
  }

  return (
    <Box
      style={{
        width: size,
        height: size,
        // backgroundColor: (colorStyle as any).backgroundColor || undefined,
        background: (colorStyle as any).background || undefined,
        boxShadow: (colorStyle as any).boxShadow || undefined,
        borderRadius: (colorStyle as any).borderRadius || '50%',
        clipPath: (colorStyle as any).clipPath || undefined,
        border: '1px solid rgba(0, 0, 0, 0.1)',
        flexShrink: 0,
      }}
    />
  );
};

export default ColorIndicator;
