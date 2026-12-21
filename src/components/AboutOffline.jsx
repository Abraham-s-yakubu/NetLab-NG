export default function AboutOffline({ isOnline, lowData }) {
  return (
    <div className="space-y-4">
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-2">
        <h2 className="text-sm font-semibold text-slate-900">
          Offline &amp; Low-Data Design
        </h2>
        <p className="text-xs text-slate-600 leading-relaxed">
          NetLab NG runs 100% in your browser with no backend, no accounts, and no
          third-party network requests. After your first visit, the service worker
          caches the app so you can keep studying even with mobile data turned off.
        </p>
        <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-2.5">
            <div className="text-slate-500">Connection</div>
            <div className="font-semibold text-slate-900 mt-0.5">
              {isOnline ? 'Online (cached)' : 'Offline mode'}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-2.5">
            <div className="text-slate-500">Low-Data Mode</div>
            <div className="font-semibold text-slate-900 mt-0.5">
              {lowData ? 'Active (system fonts)' : 'Off (self-hosted fonts)'}
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-2">
        <h2 className="text-sm font-semibold text-slate-900">
          About NetLab NG
        </h2>
        <p className="text-xs text-slate-600 leading-relaxed">
          Built by <strong>Yakubu Abraham</strong> as a free, open-source (MIT)
          networking trainer for students preparing for CCNA / Network+ style exams
          and beginners.
        </p>
        <p className="text-[11px] text-slate-500 leading-relaxed">
          All examples and practice questions are original. NetLab NG is not
          affiliated with, endorsed by, or sponsored by Cisco Systems, Inc. or
          CompTIA, Inc.
        </p>
      </section>
    </div>
  );
}
