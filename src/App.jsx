import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Download, Network, Settings, WifiOff } from 'lucide-react';
import LearnScreen from './components/learn/LearnScreen.jsx';
import { ABOUT_PAGE, pageFromHash, sectionOf } from './lib/navigation.js';
import BottomNav from './components/BottomNav.jsx';
import ModeSwitch from './components/ModeSwitch.jsx';
import ScreenErrorBoundary from './components/ScreenErrorBoundary.jsx';
import Placeholder from './components/Placeholder.jsx';
import { FOCUS_RING } from './components/ui.js';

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
  // An open lesson takes the whole screen, without the header or bottom bar.
  const [inLesson, setInLesson] = useState(false);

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
    <div className={`flex min-h-screen min-h-svh flex-col text-ink ${inLesson ? 'bg-white' : 'bg-page'}`}>
      {!inLesson && (
        <header className="page-top border-b border-line bg-white">
          <div className="mx-auto max-w-5xl">
            <div className="flex items-center justify-between gap-2 pl-4 pr-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <Network
                  className={`h-6 w-6 shrink-0 text-brand ${
                    // Offline and Install together leave no room for it on the narrowest phones.
                    !isOnline && installPrompt ? 'hidden min-[360px]:block' : ''
                  }`}
                  aria-hidden="true"
                />
                <h1 className="truncate text-[17px] font-bold tracking-tight">NetLab NG</h1>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                {!isOnline && (
                  <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-amber-800">
                    <WifiOff className="h-4 w-4" aria-hidden="true" />
                    Offline
                  </span>
                )}

                {installPrompt && (
                  <button
                    type="button"
                    onClick={handleInstall}
                    className={`btn-outline inline-flex min-h-11 items-center gap-1.5 px-2 text-[13px] font-semibold text-brand-dark min-[360px]:px-3 ${FOCUS_RING}`}
                  >
                    <Download className="hidden h-4 w-4 min-[400px]:block" aria-hidden="true" />
                    Install
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => navigate(ABOUT_PAGE)}
                  aria-label="Settings and about"
                  aria-current={page === ABOUT_PAGE ? 'page' : undefined}
                  className={`flex h-12 w-12 items-center justify-center rounded-control ${FOCUS_RING} ${
                    page === ABOUT_PAGE ? 'text-brand' : 'text-muted'
                  }`}
                >
                  <Settings className="h-[22px] w-[22px]" aria-hidden="true" />
                </button>
              </div>
            </div>

            {pageModes?.length > 1 && (
              <ModeSwitch
                label={`${section.label} pages`}
                modes={pageModes}
                value={page}
                onChange={navigate}
              />
            )}
          </div>
        </header>
      )}

      <main
        className={
          inLesson
            ? 'flex flex-1 flex-col'
            : 'above-nav mx-auto w-full max-w-5xl flex-1 space-y-4 px-4 pt-4 sm:px-5'
        }
      >
        {/* Keyed by screen so moving to another one clears an earlier error. */}
        <ScreenErrorBoundary key={screenKey}>
          <Suspense fallback={<Placeholder />}>
            {/* Tabs are switched often, so screens change at once. */}
            <div className={inLesson ? 'flex flex-1 flex-col' : undefined}>
              <Screen
                page={page}
                isOnline={isOnline}
                lowData={lowData}
                onToggleLowData={toggleLowData}
                onNavigate={navigate}
                onDueChange={setDueCount}
                onFocusMode={setInLesson}
              />
            </div>
          </Suspense>
        </ScreenErrorBoundary>
      </main>

      {!inLesson && <BottomNav active={section?.id} onSelect={openSection} />}
    </div>
  );
}
