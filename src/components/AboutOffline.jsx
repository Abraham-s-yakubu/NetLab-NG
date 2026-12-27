import { Wifi, WifiOff } from 'lucide-react';
import SwapIcon from './SwapIcon.jsx';

/** The one setting, how offline use works, and who made the app. */
export default function AboutOffline({ isOnline, lowData, onToggleLowData }) {
  const Connection = isOnline ? Wifi : WifiOff;
  return (
    <div className="mx-auto max-w-xl space-y-7">
      <section className="space-y-3">
        <h2 className="text-[22px] font-bold leading-tight">Settings</h2>
        <button
          type="button"
          role="switch"
          aria-checked={lowData}
          onClick={onToggleLowData}
          className="panel flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-semibold">Low-data mode</span>
            <span className="block text-[13px] text-muted">No animations or custom fonts</span>
          </span>
          <span aria-hidden="true" className="text-[13px] font-bold">
            {lowData ? 'On' : 'Off'}
          </span>
          <span
            aria-hidden="true"
            className={`flex h-7 w-12 shrink-0 items-center rounded-full p-1 ${
              lowData ? 'justify-end bg-brand' : 'justify-start bg-muted'
            }`}
          >
            <span className="h-5 w-5 rounded-full bg-white" />
          </span>
        </button>
      </section>

      <section className="space-y-2">
        <h2 className="text-[17px] font-bold">Using NetLab offline</h2>
        <p className="text-[15px] leading-relaxed">
          Open it once with data on. After that it works with data off. No account needed.
        </p>
        <p className="flex items-center gap-2 text-[13px] font-semibold text-muted">
          <SwapIcon icon={Connection} className="h-4 w-4" />
          {isOnline ? 'Online' : 'Offline'}
        </p>
      </section>

      <section className="space-y-2 border-t border-line pt-5">
        <h2 className="text-[17px] font-bold">About NetLab NG</h2>
        <p className="text-[15px] leading-relaxed">
          <strong>Yakubu Abraham</strong> made this free, open-source app for networking beginners
          and CCNA / Network+ students.
        </p>
        <p className="text-[13px] leading-relaxed text-muted">
          All examples and practice questions are original. NetLab NG is not affiliated with,
          endorsed by, or sponsored by Cisco Systems, Inc. or CompTIA, Inc.
        </p>
      </section>
    </div>
  );
}
