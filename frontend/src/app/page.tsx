'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import { useWallet } from '@/hooks/useWallet';
import { useContractData } from '@/hooks/useContractData';
import { useTransaction } from '@/hooks/useTransaction';
import { useToasts } from '@/hooks/useToasts';

import { Header } from '@/components/Header';
import { ForgeHero } from '@/components/ForgeHero';
import { SpecimenPlate } from '@/components/SpecimenPlate';
import { FilmstripShelf } from '@/components/FilmstripShelf';
import { Footer } from '@/components/Footer';
import { Modal } from '@/components/Modal';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { ToastViewport } from '@/components/Toast';
import { EmptyState, ErrorState, PlateSkeleton } from '@/components/states';
import { ErrorBoundary } from '@/components/ErrorBoundary';

import {
  Creature,
  EXPLORER,
  summon as summonCreature,
} from '@/lib/contract';

export default function Page(): JSX.Element {
  const wallet = useWallet();
  const data = useContractData();
  const tx = useTransaction();
  const toasts = useToasts();

  const [seed, setSeed] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [forgeOpen, setForgeOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [revealId, setRevealId] = useState<string | null>(null);

  // The featured specimen: selected one, else the most recent.
  const featured: Creature | null = useMemo(() => {
    if (data.creatures.length === 0) return null;
    if (selectedId) {
      const found = data.creatures.find((c) => c.id === selectedId);
      if (found) return found;
    }
    return data.creatures[0];
  }, [data.creatures, selectedId]);

  const rest = useMemo(
    () => (featured ? data.creatures.filter((c) => c.id !== featured.id) : data.creatures),
    [data.creatures, featured],
  );

  const SEED_MIN = 2;
  const SEED_MAX = 120;
  const seedValid = seed.trim().length >= SEED_MIN && seed.length <= SEED_MAX;

  const intensity = useMemo(() => {
    if (tx.phase !== 'consensus' && tx.phase !== 'submitted') return 0;
    switch (tx.liveStatus) {
      case 'PROPOSING':
        return 0.5;
      case 'COMMITTING':
        return 0.75;
      case 'REVEALING':
        return 1;
      default:
        return 0.35;
    }
  }, [tx.phase, tx.liveStatus]);

  const requestSummon = useCallback(() => {
    if (!wallet.address) {
      toasts.push({
        kind: 'info',
        title: 'Connect a wallet',
        message: 'Connect your wallet on Bradbury Testnet to summon a creature.',
      });
      wallet.connect();
      return;
    }
    if (!seedValid) {
      toasts.push({
        kind: 'info',
        title: 'Seed needed',
        message: 'Enter a seed of 2 to 120 characters before summoning.',
      });
      return;
    }
    setConfirmOpen(true);
  }, [wallet, seedValid, toasts]);

  const doSummon = useCallback(async () => {
    if (!wallet.address) return;
    setConfirmOpen(false);
    setForgeOpen(true);

    const loadingId = toasts.push({
      kind: 'loading',
      title: 'Summoning',
      message: 'Your creature is being forged through validator consensus.',
    });

    await tx.run({
      account: wallet.address,
      send: (client) => summonCreature(client, seed.trim()),
      onBusy: data.setBusy,
      onConfirmed: async (status, draft) => {
        try {
          // read the authoritative collection so the newest creature features
          await data.refresh();
          toasts.dismiss(loadingId);
          toasts.push({
            kind: 'success',
            title: 'Creature summoned',
            message: draft?.name
              ? `${draft.name} has been sealed into the cabinet.`
              : 'A new specimen has been sealed into the cabinet.',
            link: tx.hash
              ? { href: `${EXPLORER}/tx/${tx.hash}`, label: 'View transaction' }
              : undefined,
          });
        } catch {
          toasts.dismiss(loadingId);
          toasts.push({
            kind: 'info',
            title: 'Summon accepted',
            message: 'The creature was accepted. Refreshing the cabinet shortly.',
          });
        }
      },
    });
  }, [wallet.address, seed, tx, data, toasts]);

  // When a tx is confirmed, feature and flag the newest creature for the reveal.
  useEffect(() => {
    if (tx.phase === 'confirmed' && data.creatures.length > 0) {
      const newest = data.creatures[0];
      setSelectedId(newest.id);
      setRevealId(newest.id);
      const t = setTimeout(() => setRevealId(null), 1400);
      return () => clearTimeout(t);
    }
  }, [tx.phase, data.creatures]);

  // surface transaction errors as persistent toasts
  useEffect(() => {
    if (tx.phase === 'error' && tx.error) {
      toasts.push({ kind: 'error', title: 'Summon failed', message: tx.error });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tx.phase]);

  const closeForge = useCallback(() => {
    setForgeOpen(false);
    if (tx.phase === 'confirmed' || tx.phase === 'error') {
      tx.reset();
      setSeed('');
    }
  }, [tx]);

  const forging =
    tx.phase === 'wallet' || tx.phase === 'submitted' || tx.phase === 'consensus';

  return (
    <div className="page">
      <Header wallet={wallet} onSummon={requestSummon} />

      <ForgeHero
        stats={data.stats}
        seed={seed}
        onSeedChange={setSeed}
        onSummon={requestSummon}
        forging={forging && forgeOpen}
        liveStatus={tx.liveStatus}
        draft={tx.draft}
        intensity={intensity}
      />

      <main className="shell">
        <section className="section" aria-label="Specimen cabinet">
          <div className="section-head">
            <h2 className="section-title">Specimen cabinet</h2>
            <span className="section-hint">
              {data.stats ? `${data.stats.creatures} forged` : 'live from Bradbury'}
            </span>
          </div>

          <ErrorBoundary>
            {data.loading && data.creatures.length === 0 ? (
              <PlateSkeleton />
            ) : data.error && data.creatures.length === 0 ? (
              <ErrorState message={data.error} onRetry={data.refresh} />
            ) : data.creatures.length === 0 ? (
              <EmptyState
                title="The cabinet is empty"
                message="No creatures have been summoned yet. Enter a seed in the forge above and conjure the first specimen."
              />
            ) : (
              <>
                <AnimatePresence mode="wait">
                  {featured ? (
                    <SpecimenPlate
                      key={featured.id}
                      creature={featured}
                      justRevealed={revealId === featured.id}
                    />
                  ) : null}
                </AnimatePresence>

                {rest.length > 0 ? (
                  <div style={{ marginTop: 22 }}>
                    <div className="section-head">
                      <h3 className="section-title" style={{ fontSize: 16 }}>
                        Collection shelf
                      </h3>
                      <span className="section-hint">click to feature</span>
                    </div>
                    <FilmstripShelf
                      creatures={rest}
                      activeId={featured ? featured.id : null}
                      onSelect={setSelectedId}
                    />
                  </div>
                ) : null}
              </>
            )}
          </ErrorBoundary>
        </section>

        {data.ledger.length > 0 ? (
          <section className="section" aria-label="Summoning ledger">
            <div className="section-head">
              <h2 className="section-title">Summoning ledger</h2>
              <span className="section-hint">most recent first</span>
            </div>
            <div className="filmstrip">
              {data.ledger.map((e, i) => (
                <motion.div
                  key={`${e.creature}-${i}`}
                  className="film-card"
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  style={{ cursor: 'default' }}
                >
                  <div className="film-meta">
                    <span className="mono">{e.creature}</span>
                    <span>PWR {e.power}</span>
                  </div>
                  <span className="film-name">{e.name}</span>
                  <div className="film-meta">
                    <span>{String(e.element).toUpperCase()}</span>
                    <span>{String(e.rarity).toUpperCase()}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>
        ) : null}
      </main>

      <Footer onChain={wallet.onChain} />

      <ConfirmDialog
        open={confirmOpen}
        seed={seed}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={doSummon}
      />

      <Modal
        open={forgeOpen}
        title={tx.phase === 'confirmed' ? 'Specimen revealed' : 'Forging in progress'}
        onClose={closeForge}
        dismissable={tx.phase === 'confirmed' || tx.phase === 'error'}
        footer={
          tx.phase === 'confirmed' || tx.phase === 'error' ? (
            <button className="btn btn-accent" onClick={closeForge}>
              {tx.phase === 'confirmed' ? 'View in cabinet' : 'Close'}
            </button>
          ) : undefined
        }
      >
        {tx.phase === 'confirmed' ? (
          <div className="forge-stage">
            <span className="stage-status">Sealed</span>
            <p className="stage-line">
              {tx.draft?.name
                ? `${tx.draft.name} has been drawn from the chain and added to your cabinet.`
                : 'Your creature has been drawn from the chain and added to the cabinet.'}
            </p>
            {tx.hash ? (
              <a
                className="toast-link"
                href={`${EXPLORER}/tx/${tx.hash}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                View transaction on explorer
              </a>
            ) : null}
          </div>
        ) : tx.phase === 'error' ? (
          <ErrorState message={tx.error ?? 'The summon failed.'} />
        ) : (
          <div className="forge-stage">
            <span className="stage-status">
              {tx.phase === 'wallet' ? 'Awaiting signature' : 'Forging'}
            </span>
            <p className="stage-line">
              {tx.phase === 'wallet'
                ? 'Confirm the transaction in your wallet to begin the summoning.'
                : 'The runic circle is turning. Watch the forge above as consensus unfolds.'}
            </p>
            {tx.draft ? (
              <div className="draft-card">
                <div className="draft-name">{tx.draft.name}</div>
                {tx.draft.lore ? <p className="draft-lore">{tx.draft.lore}</p> : null}
              </div>
            ) : null}
          </div>
        )}
      </Modal>

      <ToastViewport toasts={toasts.toasts} onDismiss={toasts.dismiss} />
    </div>
  );
}
