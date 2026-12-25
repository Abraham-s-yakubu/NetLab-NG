import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Download, Info, Network, WifiOff, ZapOff } from 'lucide-react';
import LearnScreen from './components/learn/LearnScreen.jsx';
import { ABOUT_PAGE, pageFromHash, sectionOf } from './lib/navigation.js';
import BottomNav from './components/BottomNav.jsx';
import ModeSwitch from './components/ModeSwitch.jsx';
import ScreenErrorBoundary from './components/ScreenErrorBoundary.jsx';

const CidrCalculator = lazy(() => import('./components/CidrCalculator.jsx'));
const ProgressScreen = lazy(() => import('./components/ProgressScreen.jsx'));
const FixScreen = lazy(() => import('./components/fix/FixScreen.jsx'));
const HomeNetwork = lazy(() => import('./components/HomeNetwork.jsx'));
const BinaryConverter = lazy(() => import('./components/BinaryConverter.jsx'));
const BitGame = lazy(() => import('./components/BitGame.jsx'));
const PracticeTrainer = lazy(() => import('./components/PracticeTrainer.jsx'));
const AboutOffline = lazy(() => import('./components/AboutOffline.jsx'));
const WebsiteWalkthrough = lazy(() => import('./components/WebsiteWalkthrough.jsx'));
const ReferenceCards = lazy(() => import('./components/ReferenceCards.jsx'));
const Resources = lazy(() => import('./components/Resources.jsx'));

const LOW_DATA_KEY = 'netlab-low-data';

const SCREENS = {
  lessons: LearnScreen,
  home: HomeNetwork,
  web: WebsiteWalkthrough,
  resources: Resources,
  questions: PracticeTrainer,
  review: PracticeTrainer,
  fix: FixScreen,
  game: BitGame,
  cidr: CidrCalculator,
  binary: BinaryConverter,
  cards: ReferenceCards,
  progress: ProgressScreen,
  about: AboutOffline
};

export default function App({ initialLowData = false }) {
  const [page, setPage] = useState(() => pageFromHash(window.location.hash));
  const [dueCount, setDueCount] = useState(0);
  // Each section reopens where it was left.
  const lastPages = useRef({});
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

  useEffect(() => {
    const onHistory = () => setPage(pageFromHash(window.location.hash));
    window.addEventListener('popstate', onHistory);
    return () => window.removeEventListener('popstate', onHistory);
  }, []);

  const section = sectionOf(page);

  useEffect(() => {
    if (section) lastPages.current[section.id] = page;
  }, [section, page]);

  // `item` asks the page to open something: a lesson, a story or a quiz level.
  const navigate = (next, item) => {
    if (next === page) return;
    // A lesson or story goes on top of its list, so closing it shows the list.
    const overList = Boolean(item?.lesson || item?.story);
    window.history.pushState(overList ? null : (item ?? null), '', `#${next}`);
    if (overList) window.history.pushState(item, '', `#${next}`);
    setPage(next);
    window.scrollTo(0, 0);
  };

  const openSection = (next) => navigate(lastPages.current[next.id] ?? next.pages[0].id);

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

  const Screen = SCREENS[page];
  // Questions and Review are one screen, so moving between them keeps its state.
  const screenKey = page === 'review' ? 'questions' : page;
  const pageModes = section?.pages.map((item) =>
    item.id === 'review' ? { ...item, badge: dueCount, badgeLabel: 'due' } : item
  );

  const handleInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    setInstallPrompt(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#eef2f7] text-slate-900">
      <header className="page-top px-4 pb-1">
        <div className="mx-auto max-w-5xl">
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
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 space-y-4 px-3 pt-3 pb-4 sm:px-5 sm:pt-4">
        {pageModes?.length > 1 && (
          <ModeSwitch
            label={`${section.label} pages`}
            modes={pageModes}
            value={page}
            onChange={navigate}
          />
        )}

        {/* Keyed by screen so moving to another one clears an earlier error. */}
        <ScreenErrorBoundary key={screenKey}>
          <Suspense
            fallback={
              <div className="bento-card p-6 text-center text-xs font-medium text-slate-500">
                Loading…
              </div>
            }
          >
            <div className="screen-enter">
              <Screen
                page={page}
                isOnline={isOnline}
                lowData={lowData}
                onNavigate={navigate}
                onDueChange={setDueCount}
              />
            </div>
          </Suspense>
        </ScreenErrorBoundary>
      </main>

      <footer className="above-nav text-center">
        <button
          type="button"
          onClick={() => navigate(ABOUT_PAGE)}
          aria-current={page === ABOUT_PAGE ? 'page' : undefined}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-xs font-semibold text-slate-600 underline underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
        >
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
          About and offline use
        </button>
      </footer>

      <BottomNav active={section?.id} onSelect={openSection} />
    </div>
  );
}
