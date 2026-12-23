import { ShieldCheck, Wifi, WifiOff, ZapOff } from 'lucide-react';
import Backup from './Backup.jsx';

export default function AboutOffline({ isOnline, lowData }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
      <div className="md:col-span-12">
        <Backup />
      </div>
      <section className="md:col-span-7 bento-card p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-900">
          Offline &amp; Low-Data Design
        </h2>
        <p className="text-xs text-slate-600 leading-relaxed">
          NetLab NG runs 100% in your browser with no backend, no accounts, and no
          third-party network requests. After your first visit, the service worker
          caches the app so you can keep studying even with mobile data turned off.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          <div className="bento-card-mint p-3.5 flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/80 border border-teal-200 text-teal-700">
              {isOnline ? (
                <Wifi className="h-4 w-4" aria-hidden="true" />
              ) : (
                <WifiOff className="h-4 w-4 text-amber-700" aria-hidden="true" />
              )}
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Connection
              </div>
              <div className="text-xs font-bold text-slate-900 mt-0.5">
                {isOnline ? 'Online (cached)' : 'Offline mode'}
              </div>
            </div>
          </div>

          <div className="bento-card-amber p-3.5 flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/80 border border-amber-200 text-amber-800">
              <ZapOff className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Low-Data Mode
              </div>
              <div className="text-xs font-bold text-slate-900 mt-0.5">
                {lowData ? 'Active (flat UI, system fonts)' : 'Off (clay UI, local fonts)'}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="md:col-span-5 bento-card-sky p-5 flex flex-col justify-between gap-3">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sky-800">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <h2 className="text-sm font-bold text-slate-900">
              About NetLab NG
            </h2>
          </div>
          <p className="text-xs text-slate-700 leading-relaxed">
            Built by <strong>Yakubu Abraham</strong> as a free, open-source (MIT)
            networking trainer for students preparing for CCNA / Network+ style exams
            and beginners.
          </p>
        </div>
        <p className="text-[11px] text-slate-600 leading-relaxed border-t border-sky-200/80 pt-2.5">
          All examples and practice questions are original. NetLab NG is not
          affiliated with, endorsed by, or sponsored by Cisco Systems, Inc. or
          CompTIA, Inc.
        </p>
      </section>
    </div>
  );
}
