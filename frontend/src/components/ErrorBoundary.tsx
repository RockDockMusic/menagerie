'use client';

import React from 'react';
import { ErrorState } from './states';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
}

// Scoped error boundary: wraps ONLY the data section so a failed read or render
// never takes down the whole page.
export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(): void {
    // swallow: the fallback below communicates the failure to the user
  }

  reset = (): void => {
    this.setState({ hasError: false });
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <ErrorState
          message="Something went wrong while rendering the cabinet. The rest of the page is still available."
          onRetry={this.reset}
        />
      );
    }
    return this.props.children;
  }
}
