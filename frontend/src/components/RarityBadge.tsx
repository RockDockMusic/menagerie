'use client';

import { Rarity } from '@/lib/contract';

export interface RarityBadgeProps {
  rarity: Rarity;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const RARITY_COLOR: Record<string, string> = {
  COMMON: '#8aa0a3',
  UNCOMMON: '#6ee7a8',
  RARE: '#5fb0ff',
  EPIC: '#b98cff',
  MYTHIC: '#5fe6e0',
};

export function rarityColor(rarity: Rarity): string {
  return RARITY_COLOR[String(rarity).toUpperCase()] ?? '#8aa0a3';
}

// The animated foil shimmer is RESERVED ONLY for the MYTHIC badge.
export function RarityBadge({ rarity, size = 'md', className }: RarityBadgeProps): JSX.Element {
  const key = String(rarity).toUpperCase();
  const isMythic = key === 'MYTHIC';
  const color = rarityColor(key);

  const cls = [
    'rarity-badge',
    `rarity-badge--${size}`,
    isMythic ? 'rarity-badge--mythic' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  const style = isMythic
    ? undefined
    : ({
        color,
        borderColor: `${color}66`,
        background: `${color}1a`,
      } as React.CSSProperties);

  return (
    <span className={cls} style={style} data-rarity={key}>
      {key}
    </span>
  );
}
