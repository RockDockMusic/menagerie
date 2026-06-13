'use client';

import { Modal } from './Modal';
import { Info, Sparkles } from './icons';

export interface ConfirmDialogProps {
  open: boolean;
  seed: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDialog({
  open,
  seed,
  onCancel,
  onConfirm,
}: ConfirmDialogProps): JSX.Element {
  return (
    <Modal
      open={open}
      title="Confirm summon"
      onClose={onCancel}
      footer={
        <>
          <button className="btn btn-ghost" onClick={onCancel}>
            Cancel
          </button>
          <button className="btn btn-accent" onClick={onConfirm}>
            <Sparkles size={16} />
            Summon
          </button>
        </>
      }
    >
      <div className="kv">
        <span className="kv-label">Seed</span>
        <span className="kv-val" style={{ fontSize: 15, wordBreak: 'break-word' }}>
          {seed.trim()}
        </span>
      </div>
      <div className="confirm-note">
        <Info size={18} />
        <span>
          This submits a transaction on Bradbury Testnet. Network fees apply. The
          summon runs through validator consensus and can take one to five minutes.
          Continue?
        </span>
      </div>
    </Modal>
  );
}
