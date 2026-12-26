import { Component } from 'react';
import { BODY, PRIMARY } from './ui.js';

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
      <div role="alert" className="space-y-3 p-6 text-center">
        <p className="text-[17px] font-bold">This screen could not load.</p>
        <p className={BODY}>
          Connect to the internet, then reload. The other tabs still work.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className={PRIMARY}
        >
          Reload
        </button>
      </div>
    );
  }
}
