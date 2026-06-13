'use client';

import { useCallback, useRef, useState } from 'react';
import { ToastData, ToastKind } from '@/components/Toast';

export interface ToastApi {
  toasts: ToastData[];
  push: (t: Omit<ToastData, 'id'>) => string;
  update: (id: string, patch: Partial<Omit<ToastData, 'id'>>) => void;
  dismiss: (id: string) => void;
}

const AUTO_DISMISS: Record<ToastKind, number> = {
  loading: 0,
  success: 7000,
  info: 5000,
  error: 0, // errors persist until dismissed
};

export function useToasts(): ToastApi {
  const [toasts, setToasts] = useState<ToastData[]>([]);
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    const tm = timers.current[id];
    if (tm) {
      clearTimeout(tm);
      delete timers.current[id];
    }
  }, []);

  const schedule = useCallback(
    (id: string, kind: ToastKind) => {
      const ms = AUTO_DISMISS[kind];
      if (ms > 0) {
        timers.current[id] = setTimeout(() => dismiss(id), ms);
      }
    },
    [dismiss],
  );

  const push = useCallback(
    (t: Omit<ToastData, 'id'>) => {
      const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { ...t, id }]);
      schedule(id, t.kind);
      return id;
    },
    [schedule],
  );

  const update = useCallback(
    (id: string, patch: Partial<Omit<ToastData, 'id'>>) => {
      setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
      if (patch.kind) {
        const old = timers.current[id];
        if (old) clearTimeout(old);
        schedule(id, patch.kind);
      }
    },
    [schedule],
  );

  return { toasts, push, update, dismiss };
}
