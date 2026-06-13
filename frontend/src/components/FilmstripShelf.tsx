'use client';

import { motion } from 'framer-motion';
import { Creature } from '@/lib/contract';
import { ElementSigil } from './ElementSigil';
import { RarityBadge } from './RarityBadge';

export interface FilmstripShelfProps {
  creatures: Creature[];
  activeId: string | null;
  onSelect: (id: string) => void;
}

export function FilmstripShelf({
  creatures,
  activeId,
  onSelect,
}: FilmstripShelfProps): JSX.Element {
  return (
    <div className="filmstrip" role="list" aria-label="Specimen collection">
      {creatures.map((c, i) => (
        <motion.button
          key={c.id}
          role="listitem"
          className={`film-card ${c.id === activeId ? 'active' : ''}`}
          onClick={() => onSelect(c.id)}
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: Math.min(i * 0.04, 0.4) }}
          aria-label={`Feature ${c.name}, ${c.rarity} ${c.element}`}
        >
          <div className="film-top">
            <span className="film-sigil">
              <ElementSigil element={c.element} size={26} />
            </span>
            <RarityBadge rarity={c.rarity} size="sm" />
          </div>
          <span className="film-name">{c.name}</span>
          <div className="film-meta">
            <span>{String(c.element).toUpperCase()}</span>
            <span>PWR {c.power}</span>
          </div>
        </motion.button>
      ))}
    </div>
  );
}
