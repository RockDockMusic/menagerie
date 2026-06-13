'use client';

import { Boxes, AlertTriangle, Sparkles } from './icons';

export interface EmptyStateProps {
  title: string;
  message: string;
  action?: React.ReactNode;
}

export function EmptyState({ title, message, action }: EmptyStateProps): JSX.Element {
  return (
    <div className="state-box">
      <Sparkles size={30} className="glyph" />
      <h3 className="state-title">{title}</h3>
      <p className="state-msg">{message}</p>
      {action}
    </div>
  );
}

export interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps): JSX.Element {
  return (
    <div className="state-box error">
      <AlertTriangle size={30} className="glyph" />
      <h3 className="state-title">Cabinet unreachable</h3>
      <p className="state-msg">{message}</p>
      {onRetry ? (
        <button className="btn btn-ghost btn-sm" onClick={onRetry}>
          Retry
        </button>
      ) : null}
    </div>
  );
}

export function PlateSkeleton(): JSX.Element {
  return (
    <div>
      <div className="skeleton skeleton-plate" />
      <div style={{ height: 18 }} />
      <div className="skeleton-strip">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="skeleton skeleton-card" />
        ))}
      </div>
    </div>
  );
}

export function ShelfIcon(): JSX.Element {
  return <Boxes size={18} />;
}
