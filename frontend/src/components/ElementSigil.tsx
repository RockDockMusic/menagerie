'use client';

import { Element } from '@/lib/contract';

export interface ElementSigilProps {
  element: Element;
  size?: number;
  className?: string;
}

// Tint per element. Each sigil is an inline SVG glyph, no external assets.
export const ELEMENT_TINT: Record<string, string> = {
  EMBER: '#ff7a59',
  TIDE: '#3fb6ff',
  GALE: '#9fe8d6',
  STONE: '#c2a98a',
  SPARK: '#ffd45e',
  SHADE: '#9d8cff',
  BLOOM: '#7ce4a6',
  FROST: '#8fdcff',
};

export function elementTint(element: Element): string {
  return ELEMENT_TINT[String(element).toUpperCase()] ?? '#8aa0a3';
}

function Glyph({ element }: { element: string }): JSX.Element {
  switch (element) {
    case 'EMBER':
      return (
        <path
          d="M12 3c1.6 3 4.5 4.4 4.5 8.2A4.5 4.5 0 0 1 12 16a4.5 4.5 0 0 1-4.5-4.8C7.5 8.6 9 7.4 9.2 5.4 10.4 6.2 11 7.2 11 8.6c.9-.6 1.4-2 1-5.6Z"
          fill="currentColor"
        />
      );
    case 'TIDE':
      return (
        <path
          d="M12 3c3.3 4 5 6.4 5 9a5 5 0 1 1-10 0c0-2.6 1.7-5 5-9Z"
          fill="currentColor"
        />
      );
    case 'GALE':
      return (
        <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <path d="M4 8h9a2.5 2.5 0 1 0-2.5-2.5" />
          <path d="M4 12h13a2.5 2.5 0 1 1-2.5 2.5" />
          <path d="M4 16h7a2 2 0 1 1-2 2" />
        </g>
      );
    case 'STONE':
      return (
        <path
          d="M12 3 20 9v6l-8 6-8-6V9l8-6Z"
          fill="currentColor"
          opacity="0.85"
        />
      );
    case 'SPARK':
      return <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" fill="currentColor" />;
    case 'SHADE':
      return (
        <path
          d="M15.5 3.5A8 8 0 1 0 20 12a6.5 6.5 0 0 1-4.5-8.5Z"
          fill="currentColor"
        />
      );
    case 'BLOOM':
      return (
        <g fill="currentColor">
          <circle cx="12" cy="12" r="2.4" />
          <path d="M12 3c1.8 1.6 1.8 4.4 0 6-1.8-1.6-1.8-4.4 0-6ZM12 21c-1.8-1.6-1.8-4.4 0-6 1.8 1.6 1.8 4.4 0 6ZM3 12c1.6-1.8 4.4-1.8 6 0-1.6 1.8-4.4 1.8-6 0ZM21 12c-1.6 1.8-4.4 1.8-6 0 1.6-1.8 4.4-1.8 6 0Z" />
        </g>
      );
    case 'FROST':
      return (
        <g stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <path d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17" />
          <path d="M9 4l3 2 3-2M9 20l3-2 3 2" fill="none" />
        </g>
      );
    default:
      return <circle cx="12" cy="12" r="7" fill="currentColor" />;
  }
}

export function ElementSigil({ element, size = 24, className }: ElementSigilProps): JSX.Element {
  const key = String(element).toUpperCase();
  const tint = elementTint(key);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      role="img"
      aria-label={`${key} element`}
      className={className}
      style={{ color: tint }}
    >
      <Glyph element={key} />
    </svg>
  );
}
