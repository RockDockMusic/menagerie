'use client';

import { CONTRACT_ADDRESS, EXPLORER, FAUCET, DOCS } from '@/lib/contract';
import { shortAddr } from '@/lib/format';
import { ExternalLink } from './icons';

export interface FooterProps {
  onChain: boolean;
}

export function Footer({ onChain }: FooterProps): JSX.Element {
  const isPlaceholder = /^0x0+$/.test(CONTRACT_ADDRESS);
  return (
    <footer className="footer-strip">
      <div className="footer-inner shell">
        <span className="footer-link">
          <span className={`net-dot ${onChain ? '' : 'off'}`} />
          Bradbury Testnet
        </span>
        <span className="footer-sep">/</span>
        {isPlaceholder ? (
          <span title="Contract address is set at deploy time">
            Contract pending deploy
          </span>
        ) : (
          <a
            className="footer-link"
            href={`${EXPLORER}/address/${CONTRACT_ADDRESS}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {shortAddr(CONTRACT_ADDRESS)}
            <ExternalLink size={12} />
          </a>
        )}
        <span className="footer-sep">/</span>
        <a className="footer-link" href={FAUCET} target="_blank" rel="noopener noreferrer">
          Faucet
          <ExternalLink size={12} />
        </a>
        <span className="footer-sep">/</span>
        <a className="footer-link" href={EXPLORER} target="_blank" rel="noopener noreferrer">
          Explorer
          <ExternalLink size={12} />
        </a>
        <span className="footer-sep">/</span>
        <a className="footer-link" href={DOCS} target="_blank" rel="noopener noreferrer">
          Docs
          <ExternalLink size={12} />
        </a>
      </div>
    </footer>
  );
}
