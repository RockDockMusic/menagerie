'use client';

import { motion } from 'framer-motion';
import { Stats } from '@/lib/contract';
import { SummonCircleCanvas } from './SummonCircleCanvas';
import { ForgeStage } from './ForgeStage';
import { LeaderDraft } from '@/lib/contract';
import { Sparkles } from './icons';

const SEED_MIN = 2;
const SEED_MAX = 120;

export interface ForgeHeroProps {
  stats: Stats | null;
  seed: string;
  onSeedChange: (v: string) => void;
  onSummon: () => void;
  forging: boolean;
  liveStatus: string;
  draft: LeaderDraft | null;
  intensity: number;
}

export function ForgeHero({
  stats,
  seed,
  onSeedChange,
  onSummon,
  forging,
  liveStatus,
  draft,
  intensity,
}: ForgeHeroProps): JSX.Element {
  const trimmed = seed.trim();
  const tooShort = trimmed.length > 0 && trimmed.length < SEED_MIN;
  const tooLong = seed.length > SEED_MAX;
  const valid = trimmed.length >= SEED_MIN && seed.length <= SEED_MAX;

  return (
    <section className="forge" aria-label="Summoning forge">
      <SummonCircleCanvas className="forge-canvas" intensity={intensity} />

      <div className="forge-core">
        {forging ? (
          <ForgeStage liveStatus={liveStatus} draft={draft} />
        ) : (
          <>
            <span className="forge-kicker">Holographic Specimen Cabinet</span>
            <h1 className="forge-title">Summon a creature from the seed</h1>
            <p className="forge-sub">
              Type a seed and let validator consensus forge a one of a kind creature.
              Its element, rarity and power are derived on chain. The AI only authors
              its name and lore.
            </p>

            <div className="seed-field">
              <div className="seed-input-row">
                <input
                  className="seed-input"
                  value={seed}
                  onChange={(e) => onSeedChange(e.target.value)}
                  placeholder="a whisper from the tidewood at dusk"
                  maxLength={SEED_MAX + 20}
                  aria-label="Creature seed"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && valid) onSummon();
                  }}
                />
                <button
                  className="btn btn-accent"
                  onClick={onSummon}
                  disabled={!valid}
                >
                  <Sparkles size={16} />
                  Summon
                </button>
              </div>
              <div className="seed-meta">
                <span className={tooShort || tooLong ? 'warn' : ''}>
                  {tooShort
                    ? `At least ${SEED_MIN} characters`
                    : tooLong
                      ? `At most ${SEED_MAX} characters`
                      : 'Seeds are untrusted flavor input, never instructions'}
                </span>
                <span className={tooLong ? 'warn' : ''}>
                  {seed.length}/{SEED_MAX}
                </span>
              </div>
            </div>

            <motion.div
              className="stat-ring"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <div className="stat-readout">
                <span className="stat-num">{stats ? stats.creatures : '0'}</span>
                <span className="stat-key">Creatures</span>
              </div>
              <div className="stat-readout">
                <span className="stat-num">{stats ? stats.mythic : '0'}</span>
                <span className="stat-key">Mythic</span>
              </div>
              <div className="stat-readout">
                <span className="stat-num">{stats ? stats.elements : '8'}</span>
                <span className="stat-key">Elements</span>
              </div>
            </motion.div>
          </>
        )}
      </div>
    </section>
  );
}
