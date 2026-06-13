'use client';

import { AnimatePresence, motion } from 'framer-motion';
import {
  Loader2,
  CircleCheck,
  AlertTriangle,
  Info,
  X,
  ExternalLink,
} from './icons';

export type ToastKind = 'loading' | 'success' | 'error' | 'info';

export interface ToastData {
  id: string;
  kind: ToastKind;
  title: string;
  message?: string;
  link?: { href: string; label: string };
}

export interface ToastViewportProps {
  toasts: ToastData[];
  onDismiss: (id: string) => void;
}

function ToastIcon({ kind }: { kind: ToastKind }): JSX.Element {
  const cls = `toast-icon ${kind}`;
  if (kind === 'loading')
    return <Loader2 size={18} className={cls} style={{ animation: 'spin 1s linear infinite' }} />;
  if (kind === 'success') return <CircleCheck size={18} className={cls} />;
  if (kind === 'error') return <AlertTriangle size={18} className={cls} />;
  return <Info size={18} className={cls} />;
}

export function ToastViewport({ toasts, onDismiss }: ToastViewportProps): JSX.Element {
  return (
    <div className="toast-stack" aria-live="polite" aria-atomic="false">
      <style>{'@keyframes spin{to{transform:rotate(360deg)}}'}</style>
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            className="toast"
            role="status"
            layout
            initial={{ opacity: 0, x: 40, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
          >
            <span className="toast-icon-wrap">
              <ToastIcon kind={t.kind} />
            </span>
            <div className="toast-body">
              <span className="toast-title">{t.title}</span>
              {t.message ? <span className="toast-msg">{t.message}</span> : null}
              {t.link ? (
                <a
                  className="toast-link"
                  href={t.link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t.link.label}
                  <ExternalLink size={12} />
                </a>
              ) : null}
            </div>
            <button
              className="toast-close"
              onClick={() => onDismiss(t.id)}
              aria-label="Dismiss notification"
            >
              <X size={15} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
