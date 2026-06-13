'use client';

import { motion } from 'framer-motion';
import { LeaderDraft } from '@/lib/contract';

export interface ForgeStageProps {
  liveStatus: string;
  draft: LeaderDraft | null;
}

const STEPS = ['PROPOSING', 'COMMITTING', 'REVEALING'];

function statusLine(status: string): string {
  switch (status) {
    case 'LEADER_TIMEOUT':
    case 'VALIDATORS_TIMEOUT':
      return 'The aether churns, the leader rotates. Holding the circle steady.';
    case 'PROPOSING':
      return 'A leader draws breath and proposes the creature.';
    case 'COMMITTING':
      return 'Validators commit their judgement to the seal.';
    case 'REVEALING':
      return 'The seal is revealed and the verdict converges.';
    case 'PENDING':
      return 'The summoning enters the consensus circle.';
    case 'ACCEPTED':
    case 'FINALIZED':
      return 'Consensus reached. Drawing the specimen from the chain.';
    default:
      return 'Channeling the summoning through validator consensus.';
  }
}

export function ForgeStage({ liveStatus, draft }: ForgeStageProps): JSX.Element {
  const activeIdx = STEPS.indexOf(liveStatus);
  return (
    <motion.div
      className="forge-stage"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <span className="stage-status">{(liveStatus || 'PENDING').replace(/_/g, ' ')}</span>
      <p className="stage-line">{statusLine(liveStatus)}</p>

      <div className="stage-steps">
        {STEPS.map((s, i) => (
          <span
            key={s}
            className={`stage-step ${i <= activeIdx ? 'on' : ''}`}
          >
            {s}
          </span>
        ))}
      </div>

      {draft ? (
        <motion.div
          className="draft-card"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div className="draft-name">{draft.name}</div>
          {draft.lore ? <p className="draft-lore">{draft.lore}</p> : null}
          <p className="seed-meta" style={{ marginTop: 10 }}>
            <span>Leader draft materializing, awaiting the seal</span>
          </p>
        </motion.div>
      ) : (
        <p className="stage-line">
          This may take one to five minutes while validators reach consensus.
        </p>
      )}
    </motion.div>
  );
}
