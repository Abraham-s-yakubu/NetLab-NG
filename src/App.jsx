import { Suspense, lazy, useEffect, useState } from 'react';
import {
  Binary,
  BookOpen,
  Calculator,
  Download,
  Globe,
  GraduationCap,
  Info,
  Network,
  Route,
  WifiOff,
  ZapOff
} from 'lucide-react';
import LearnScreen from './components/learn/LearnScreen.jsx';
import ScreenErrorBoundary from './components/ScreenErrorBoundary.jsx';

const CidrCalculator = lazy(() => import('./components/CidrCalculator.jsx'));
const BinaryScreen = lazy(() => import('./components/BinaryScreen.jsx'));
const PracticeTrainer = lazy(() => import('./components/PracticeTrainer.jsx'));
const AboutOffline = lazy(() => import('./components/AboutOffline.jsx'));
const WebsiteWalkthrough = lazy(() => import('./components/WebsiteWalkthrough.jsx'));
const ReferenceCards = lazy(() => import('./components/ReferenceCards.jsx'));

const LOW_DATA_KEY = 'netlab-low-data';

const TABS = [
  { id: 'learn', label: 'Learn', icon: Route, Screen: LearnScreen },
  { id: 'cidr', label: 'CIDR', icon: Calculator, Screen: CidrCalculator },
  { id: 'practice', label: 'Practice', icon: GraduationCap, Screen: PracticeTrainer },
  { id: 'web', label: 'Website', icon: Globe, Screen: WebsiteWalkthrough },
  { id: 'cards', label: 'Cards', icon: BookOpen, Screen: ReferenceCards },
  { id: 'binary', label: 'Binary', icon: Binary, Screen: BinaryScreen }
];

// Reached from the footer, so the tab bar keeps to the learning tools.
const ABOUT = { id: 'about', Screen: AboutOffline };

export default function App({ initialLowData = false }) {
  const [activeTab, setActiveTab] = useState('learn');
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

  const { Screen } = [...TABS, ABOUT].find((tab) => tab.id === activeTab);

  const handleInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    setInstallPrompt(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#eef2f7] text-slate-900">
      <header className="sm:sticky sm:top-0 z-20 px-3 pt-3 pb-1.5 sm:px-5 sm:pt-4">
        <div className="mx-auto max-w-5xl bento-card px-3.5 py-2.5 sm:px-4 sm:py-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="clay-badge flex h-10 w-10 shrink-0 items-center justify-center text-white">
                <Network className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h1 className="text-[15px] font-bold tracking-tight text-slate-900 leading-tight truncate">
                  NetLab NG
                </h1>
                <p className="text-[11px] font-medium text-slate-500 leading-tight truncate">
                  Networking trainer
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {!isOnline && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 border border-amber-300/70 px-2.5 py-1 text-[11px] font-semibold text-amber-900">
                  <WifiOff className="h-3 w-3" aria-hidden="true" />
                  Offline
                </span>
              )}

              {installPrompt && (
                <button
                  type="button"
                  onClick={handleInstall}
                  className="clay-pill-active inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white transition-transform active:translate-y-px focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Install
                </button>
              )}

              <button
                type="button"
                onClick={toggleLowData}
                aria-pressed={lowData}
                title="Toggle Low-data mode (disables animations, shadows, and web fonts)"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 ${
                  lowData
                    ? 'clay-pill-active text-white'
                    : 'clay-pill text-slate-700 hover:text-teal-900'
                }`}
              >
                <ZapOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Low-data</span>
              </button>
            </div>
          </div>

          <nav
            aria-label="Primary sections"
            className="mt-2.5 grid grid-cols-3 min-[360px]:grid-cols-6 gap-1 clay-well p-1"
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
                  className={`inline-flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 rounded-2xl sm:rounded-full min-h-11 sm:px-2.5 py-1.5 text-[11px] sm:text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                    active
                      ? 'clay-pill-active text-white'
                      : 'border border-transparent text-slate-600 hover:text-slate-900 hover:bg-white/60'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-3 pt-3 pb-8 sm:px-5 sm:pt-4">
        {/* Keyed by tab so moving to another screen clears an earlier error. */}
        <ScreenErrorBoundary key={activeTab}>
          <Suspense
            fallback={
              <div className="bento-card p-6 text-center text-xs font-medium text-slate-500">
                Loading…
              </div>
            }
          >
            <div className="screen-enter">
              <Screen isOnline={isOnline} lowData={lowData} onNavigate={setActiveTab} />
            </div>
          </Suspense>
        </ScreenErrorBoundary>
      </main>

      <footer className="pb-4 text-center">
        <button
          type="button"
          onClick={() => setActiveTab(ABOUT.id)}
          aria-current={activeTab === ABOUT.id ? 'page' : undefined}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-xs font-semibold text-slate-600 underline underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
        >
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
          About and offline use
        </button>
      </footer>
    </div>
  );
}
