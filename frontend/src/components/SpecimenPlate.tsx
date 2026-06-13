'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Creature, EXPLORER } from '@/lib/contract';
import { shortAddr, copyText } from '@/lib/format';
import { ElementSigil } from './ElementSigil';
import { RarityBadge } from './RarityBadge';
import { Copy, Check, ExternalLink } from './icons';

export interface SpecimenPlateProps {
  creature: Creature;
  justRevealed?: boolean;
}

export function SpecimenPlate({ creature, justRevealed }: SpecimenPlateProps): JSX.Element {
  const [copiedId, setCopiedId] = useState(false);
  const [copiedAddr, setCopiedAddr] = useState(false);

  const copy = async (
    text: string,
    set: (v: boolean) => void,
  ) => {
    const ok = await copyText(text);
    if (ok) {
      set(true);
      setTimeout(() => set(false), 1400);
    }
  };

  return (
    <motion.article
      key={creature.id}
      className={`plate ${justRevealed ? 'reveal-burst' : ''}`}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 220, damping: 26 }}
    >
      <div className="plate-sigil">
        <motion.div
          initial={justRevealed ? { scale: 0.4, opacity: 0 } : false}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 18 }}
        >
          <ElementSigil element={creature.element} size={120} />
        </motion.div>
      </div>

      <div className="plate-body">
        <div className="plate-toprow">
          <span className="plate-id mono">{creature.id}</span>
          <RarityBadge rarity={creature.rarity} size="lg" />
        </div>

        <h3 className="plate-name">{creature.name}</h3>

        <div className="plate-tags">
          <span className="element-tag">
            <ElementSigil element={creature.element} size={14} />
            {String(creature.element).toUpperCase()}
          </span>
        </div>

        <p className="plate-lore">{creature.lore}</p>

        <div className="plate-foot">
          <div className="kv">
            <span className="kv-label">Power</span>
            <span className="kv-val power-val mono">{creature.power}</span>
          </div>
          <div className="kv">
            <span className="kv-label">Seed</span>
            <span className="kv-val" style={{ maxWidth: 220, wordBreak: 'break-word' }}>
              {creature.seed}
            </span>
          </div>
          <div className="kv">
            <span className="kv-label">Identifier</span>
            <button
              className="kv-val copyable mono"
              onClick={() => copy(creature.id, setCopiedId)}
              aria-label="Copy creature id"
            >
              {creature.id}
              {copiedId ? <Check size={13} /> : <Copy size={13} />}
            </button>
          </div>
          <div className="kv">
            <span className="kv-label">Summoner</span>
            <button
              className="kv-val copyable mono"
              onClick={() => copy(creature.summoner, setCopiedAddr)}
              aria-label="Copy summoner address"
            >
              {shortAddr(creature.summoner)}
              {copiedAddr ? <Check size={13} /> : <Copy size={13} />}
            </button>
          </div>
          <a
            className="footer-link mono"
            href={`${EXPLORER}/address/${creature.summoner}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{ alignSelf: 'flex-end', fontSize: 12 }}
          >
            Explorer
            <ExternalLink size={12} />
          </a>
        </div>
      </div>
    </motion.article>
  );
}
