import React from 'react';

interface AppLoadBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  appName?: string;
}

interface AppLoadBoundaryState {
  failed: boolean;
}

export class AppLoadBoundary extends React.Component<
  AppLoadBoundaryProps,
  { failed: boolean }
> {
  state: AppLoadBoundaryState = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <div role="alert" className="p-6 text-white/80">
          <p>This app could not load. Reload the desktop to try again.</p>
          <button className="mt-3 underline" onClick={() => window.location.reload()}>
            Reload desktop
          </button>
        </div>
      );
    }

    // Show loading fallback with aria-live announcement
    if (this.props.fallback) {
      return (
        <div aria-live="polite" aria-atomic="true" className="p-6 text-white/70">
          {this.props.fallback}
        </div>
      );
    }

    return this.props.children;
  }
}
