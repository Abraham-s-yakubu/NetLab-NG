import { Component } from 'react';

/**
 * Keeps the header and tabs usable when a lazy-loaded screen fails to load.
 * React caches a failed lazy import, so retrying needs a page reload.
 */
export default class ScreenErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <div role="alert" className="bento-card p-6 text-center space-y-3">
        <p className="text-sm font-semibold text-slate-900">This screen could not load.</p>
        <p className="text-xs text-slate-600">
          Connect to the internet, then reload. The other tabs still work.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="clay-pill-active px-5 py-2.5 text-xs font-bold text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
        >
          Reload
        </button>
      </div>
    );
  }
}
