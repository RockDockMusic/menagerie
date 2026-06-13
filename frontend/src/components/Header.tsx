'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { WalletState } from '@/hooks/useWallet';
import { shortAddr, copyText } from '@/lib/format';
import { Wallet, ChevronDown, Copy, Check, Power, Sparkles } from './icons';

export interface HeaderProps {
  wallet: WalletState;
  onSummon: () => void;
}

export function Header({ wallet, onSummon }: HeaderProps): JSX.Element {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  const copy = async () => {
    if (!wallet.address) return;
    const ok = await copyText(wallet.address);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    }
  };

  return (
    <div className="header-wrap">
      <div className="header-pill">
        <div className="brand">
          <span className="brand-mark" aria-hidden>
            <Sparkles size={15} />
          </span>
          <span className="brand-text">MENAGERIE</span>
        </div>

        <div className="header-actions">
          <span className="net-badge" title="GenLayer Bradbury Testnet">
            <span className={`net-dot ${wallet.onChain ? '' : 'off'}`} />
            Bradbury
          </span>

          <button className="btn btn-accent btn-sm" onClick={onSummon}>
            <Sparkles size={15} />
            Summon
          </button>

          {wallet.address ? (
            <div className="wallet-chip" ref={ref}>
              <button
                className="chip-btn"
                onClick={() => setOpen((v) => !v)}
                aria-haspopup="menu"
                aria-expanded={open}
              >
                {shortAddr(wallet.address)}
                <ChevronDown size={14} />
              </button>
              <AnimatePresence>
                {open ? (
                  <motion.div
                    className="dropdown"
                    role="menu"
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.14 }}
                  >
                    <div className="dropdown-row">
                      <span className="dropdown-label">Address</span>
                    </div>
                    <button className="dropdown-row copyable" onClick={copy} role="menuitem">
                      <span className="dropdown-val">{shortAddr(wallet.address)}</span>
                      {copied ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                    <hr className="hr" />
                    <div className="dropdown-row">
                      <span className="dropdown-label">Balance</span>
                      <span className="dropdown-val">
                        {wallet.balance ?? '0'} GEN
                      </span>
                    </div>
                    <div className="dropdown-row">
                      <span className="dropdown-label">Network</span>
                      <span className="dropdown-val">
                        {wallet.onChain ? 'Bradbury' : 'Wrong chain'}
                      </span>
                    </div>
                    <hr className="hr" />
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => {
                        wallet.disconnect();
                        setOpen(false);
                      }}
                      role="menuitem"
                    >
                      <Power size={14} />
                      Disconnect
                    </button>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          ) : (
            <button
              className="btn btn-ghost btn-sm"
              onClick={wallet.connect}
              disabled={wallet.connecting}
            >
              <Wallet size={15} />
              {wallet.connecting ? 'Connecting' : 'Connect'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
