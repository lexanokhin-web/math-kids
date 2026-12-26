import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { applyTheme } from './utils/theme';
import { findGame, MOVED, rememberGame } from './data/catalog';
import AppShell from './components/ui/AppShell';
import ErrorBoundary from './components/ErrorBoundary';
import MainMenu from './components/MainMenu';
import { stopSpeech } from './audio/player';
import { showVoiceHelp, useSpeechStore } from './speech/store';
import { breakIsDue, breakIsOver, countActiveTime, ROUND_OVER } from './utils/breaks';
import { takeNewVersion } from './utils/freshStart';

/** Animations are loaded with the first page that needs them, the start page does without */
const Motion = lazy(() => import('./components/ui/Motion'));
const GameView = lazy(() => import('./components/GameView'));
const SyllablesView = lazy(() => import('./components/SyllablesView'));
const TwoSyllableWordsView = lazy(() => import('./components/TwoSyllableWordsView'));
const PhrasesView = lazy(() => import('./components/PhrasesView'));
const SentencesView = lazy(() => import('./components/SentencesView'));
const LolaLevel2View = lazy(() => import('./components/LolaLevel2View'));
const LolaLevel3View = lazy(() => import('./components/LolaLevel3View'));
const LolaLevel4View = lazy(() => import('./components/LolaLevel4View'));
const ExtendedSentencesView = lazy(() => import('./components/ExtendedSentencesView'));
const ProgressView = lazy(() => import('./components/ProgressView'));
const SettingsView = lazy(() => import('./components/SettingsView'));
const ParentsView = lazy(() => import('./components/ParentsView'));
const BreakReminder = lazy(() => import('./components/BreakReminder'));
const VoiceHelp = lazy(() => import('./components/VoiceHelp'));
const WinterView = lazy(() => import('./components/WinterView'));
const StickerBookView = lazy(() => import('./components/StickerBookView'));
const MatchingGameView = lazy(() => import('./components/MatchingGameView'));
const ArtikelGameView = lazy(() => import('./components/ArtikelGameView'));
const WortartenGameView = lazy(() => import('./components/WortartenGameView'));
const SyllableTrainView = lazy(() => import('./components/SyllableTrainView'));
const ComparisonGameView = lazy(() => import('./components/ComparisonGameView'));
const RhymeGameView = lazy(() => import('./components/RhymeGameView'));
const SequenceGameView = lazy(() => import('./components/SequenceGameView'));
const GapGameView = lazy(() => import('./components/GapGameView'));
const UnscrambleGameView = lazy(() => import('./components/UnscrambleGameView'));
const SequenceMemoryGameView = lazy(() => import('./components/SequenceMemoryGameView'));
const BridgeGameView = lazy(() => import('./components/BridgeGameView'));
const ImageWordMatchView = lazy(() => import('./components/ImageWordMatchView'));
const MultiplicationLevelSelect = lazy(() => import('./components/MultiplicationLevelSelect'));
const MultiplicationGameView = lazy(() => import('./components/MultiplicationGameView'));
const ClockGameView = lazy(() => import('./components/ClockGameView'));
const ClockWordsGameView = lazy(() => import('./components/ClockWordsGameView'));
const ClockPracticeDualView = lazy(() => import('./components/ClockPracticeDualView'));
const QuizView = lazy(() => import('./quiz/QuizView'));
const TextLibrary = lazy(() => import('./quiz/TextLibrary'));
const WorldView = lazy(() => import('./world/WorldView'));
const MateApp = lazy(() => import('./mate/App'));

const APP_NAME = document.title;
const PAGE_NAMES: Record<string, string> = { '/insel': 'Foxis Insel', '/sticker-book': 'Stickerbuch', '/progress': 'Erfolge', '/settings': 'Optionen', '/eltern': 'Für Eltern', '/mate': 'Mathe-Olympiade' };

/** Remembers the last game for "Weiter lernen", names the tab, starts pages at the top, stops leftover speech and lets a new version in. */
const RouteEffects = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    rememberGame(pathname);
    const name = findGame(pathname)?.game.title ?? PAGE_NAMES[pathname];
    document.title = name ? `${name} – Math Kids` : APP_NAME;
    window.scrollTo(0, 0);
    takeNewVersion();
    return stopSpeech;
  }, [pathname]);
  return null;
};

/** Comes between two pages or two rounds, never in the middle of a task */
const Breaks = () => {
  const { pathname } = useLocation();
  const [page, setPage] = useState(pathname);
  const [due, setDue] = useState(false);
  useEffect(countActiveTime, []);
  useEffect(() => {
    const check = () => { if (breakIsDue()) setDue(true); };
    window.addEventListener(ROUND_OVER, check);
    return () => window.removeEventListener(ROUND_OVER, check);
  }, []);
  if (page !== pathname) {
    setPage(pathname);
    if (breakIsDue()) setDue(true);
  }
  return due && <Suspense fallback={null}><BreakReminder onClose={() => { breakIsOver(); setDue(false); }} /></Suspense>;
};

/** Opened by the microphone in a game as long as nobody has switched it on */
const Help = () => {
  const { pathname } = useLocation(), { help } = useSpeechStore();
  useEffect(() => () => showVoiceHelp(null), [pathname]);
  return help && <Suspense fallback={null}><VoiceHelp kind={help} /></Suspense>;
};

const Guarded = ({ children }: { children: ReactNode }) => <ErrorBoundary path={useLocation().pathname}>{children}</ErrorBoundary>;

function App() {
  const [themeId, setThemeId] = useState(() =>
    localStorage.getItem('mathkids_theme') || 'classic'
  );

  useEffect(() => {
    applyTheme(themeId);
  }, [themeId]);

  const handleThemeChange = (newThemeId: string) => {
    setThemeId(newThemeId);
    localStorage.setItem('mathkids_theme', newThemeId);
  };

  return (
      <BrowserRouter>
        <RouteEffects />
        <Breaks />
        <Help />
        <div className="app-container">
          <Guarded>
          <Suspense fallback={<div className="page-loading" role="status" aria-label="Wird geladen" />}>
            <Routes>
              <Route element={<AppShell />}>
                <Route path="/" element={<MainMenu />} />
                <Route element={<Motion />}>
                <Route path="/insel" element={<WorldView />} />
                <Route path="/progress" element={<ProgressView />} />
                <Route path="/sticker-book" element={<StickerBookView />} />
                <Route
                  path="/settings"
                  element={<SettingsView themeId={themeId} onThemeChange={handleThemeChange} />}
                />
                <Route path="/eltern" element={<ParentsView />} />
                </Route>
              </Route>
              <Route element={<Motion />}>
              <Route path="/game/:mode" element={<GameView />} />
              <Route path="/game/multiplication" element={<MultiplicationLevelSelect />} />
              <Route path="/game/multiplication/level/:levelId" element={<MultiplicationGameView />} />
              <Route path="/syllables" element={<SyllablesView />} />
              <Route path="/words" element={<TwoSyllableWordsView />} />
              <Route path="/phrases" element={<PhrasesView />} />
              <Route path="/sentences" element={<SentencesView />} />
              <Route path="/lola-level-2" element={<LolaLevel2View />} />
              <Route path="/lola-level-3" element={<LolaLevel3View />} />
              <Route path="/lola-level-4" element={<LolaLevel4View />} />
              <Route path="/extended-sentences" element={<ExtendedSentencesView />} />
              <Route path="/winter" element={<WinterView />} />
              <Route path="/matching/:type" element={<MatchingGameView />} />
              <Route path="/artikel" element={<ArtikelGameView />} />
              <Route path="/wortarten" element={<WortartenGameView />} />
              <Route path="/syllables-train" element={<SyllableTrainView />} />
              <Route path="/comparison" element={<ComparisonGameView />} />
              <Route path="/rhyme" element={<RhymeGameView />} />
              <Route path="/sequence" element={<SequenceGameView />} />
              <Route path="/gap" element={<GapGameView />} />
              <Route path="/unscramble" element={<UnscrambleGameView />} />
              <Route path="/sequence-memory" element={<SequenceMemoryGameView />} />
              <Route path="/bridge" element={<BridgeGameView />} />
              <Route path="/image-match" element={<ImageWordMatchView />} />
              <Route path="/clock" element={<ClockGameView />} />
              <Route path="/clock-words" element={<ClockWordsGameView />} />
              <Route path="/clock-dual" element={<ClockPracticeDualView />} />
              <Route path="/quiz/:id" element={<QuizView />} />
              <Route path="/texte/:id?" element={<TextLibrary />} />
              <Route path="/mate/*" element={<MateApp />} />
              </Route>
              {Object.entries(MOVED).map(([from, to]) => <Route key={from} path={from} element={<Navigate to={to} replace />} />)}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
          </Guarded>
        </div>
      </BrowserRouter>
  );
}

export default App;
