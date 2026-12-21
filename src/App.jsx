import { Suspense, lazy, useEffect, useState } from 'react';
import { Binary, Calculator, Download, Info, Network, WifiOff, ZapOff } from 'lucide-react';
import CidrCalculator from './components/CidrCalculator.jsx';

const BinaryConverter = lazy(() => import('./components/BinaryConverter.jsx'));
const AboutOffline = lazy(() => import('./components/AboutOffline.jsx'));

const LOW_DATA_KEY = 'netlab-low-data';

const TABS = [
  { id: 'cidr', label: 'CIDR Calc', icon: Calculator },
  { id: 'binary', label: 'Binary', icon: Binary },
  { id: 'about', label: 'Offline Info', icon: Info }
];

export default function App({ initialLowData = false }) {
  const [activeTab, setActiveTab] = useState('cidr');
  const [lowData, setLowData] = useState(initialLowData);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [installPrompt, setInstallPrompt] = useState(null);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
    };
  }, []);

  const toggleLowData = () => {
    const next = !lowData;
    setLowData(next);
    try {
      localStorage.setItem(LOW_DATA_KEY, String(next));
    } catch {
      // Ignore storage errors
    }
    if (next) {
      document.documentElement.classList.add('low-data');
    } else {
      document.documentElement.classList.remove('low-data');
      import('./fonts.css');
    }
  };

  const handleInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    setInstallPrompt(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-3 py-2.5 sm:px-4">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-700 text-white">
              <Network className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm font-bold tracking-tight text-slate-900 leading-tight truncate">
                NetLab NG
              </h1>
              <p className="text-[11px] text-slate-500 leading-tight truncate">
                IPv4 Subnetting Toolkit
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {!isOnline && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-1 text-[11px] font-medium text-amber-900">
                <WifiOff className="h-3 w-3" aria-hidden="true" />
                Offline
              </span>
            )}

            {installPrompt && (
              <button
                type="button"
                onClick={handleInstall}
                className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Install
              </button>
            )}

            <button
              type="button"
              onClick={toggleLowData}
              aria-pressed={lowData}
              title="Toggle Low-data mode (disables animations and web fonts)"
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                lowData
                  ? 'border-teal-700 bg-teal-50 text-teal-900'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <ZapOff className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Low-data</span>
            </button>
          </div>
        </div>

        <nav
          aria-label="Primary sections"
          className="mx-auto flex max-w-3xl gap-1 px-3 pb-2 sm:px-4"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                  active
                    ? 'bg-teal-700 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-3 py-4 sm:px-4">
        {activeTab === 'cidr' && <CidrCalculator />}
        {activeTab === 'binary' && (
          <Suspense
            fallback={
              <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-xs text-slate-500">
                Loading binary converter…
              </div>
            }
          >
            <BinaryConverter />
          </Suspense>
        )}
        {activeTab === 'about' && (
          <Suspense
            fallback={
              <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-xs text-slate-500">
                Loading offline info…
              </div>
            }
          >
            <AboutOffline isOnline={isOnline} lowData={lowData} />
          </Suspense>
        )}
      </main>
    </div>
  );
}
