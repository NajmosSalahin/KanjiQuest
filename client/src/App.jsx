import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ToastProvider } from './components/ui/Toast.jsx';
import { Skeleton } from './components/ui/Skeleton.jsx';
import { AppErrorBoundary } from './components/AppErrorBoundary.jsx';
import { RequireAuth, RedirectIfAuthed } from './components/guards.jsx';
import { useAuth } from './stores/auth.js';
import { applyTheme, watchSystemTheme } from './lib/theme.js';
import { useDocumentTitle } from './lib/useDocumentTitle.js';

const AppShell = lazy(() =>
  import('./components/AppShell.jsx').then((module) => ({ default: module.AppShell }))
);
const ServerStateProvider = lazy(() =>
  import('./components/ServerStateProvider.jsx').then((module) => ({
    default: module.ServerStateProvider,
  }))
);
const Login = lazy(() => import('./pages/Login.jsx'));
const Register = lazy(() => import('./pages/Register.jsx'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword.jsx'));
const ResetPassword = lazy(() => import('./pages/ResetPassword.jsx'));
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));
const KitchenSink = lazy(() => import('./pages/KitchenSink.jsx'));
const Learn = lazy(() => import('./pages/Learn.jsx'));
const KanjiDetail = lazy(() => import('./pages/KanjiDetail.jsx'));
const Licenses = lazy(() => import('./pages/Licenses.jsx'));
const Review = lazy(() => import('./pages/Review.jsx'));
const QuizHub = lazy(() => import('./pages/QuizHub.jsx'));
const QuizSession = lazy(() => import('./pages/QuizSession.jsx'));
const Stats = lazy(() => import('./pages/Stats.jsx'));
const Store = lazy(() => import('./pages/Store.jsx'));
const Leaderboard = lazy(() => import('./pages/Leaderboard.jsx'));
const Profile = lazy(() => import('./pages/Profile.jsx'));

const isDev = import.meta.env.DEV;

/** Canonical URLs are per-route in a SPA; keep the head tag in sync (§13). */
function CanonicalLink() {
  const { pathname } = useLocation();

  useEffect(() => {
    let link = document.head.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = window.location.origin + pathname;
  }, [pathname]);

  return null;
}

const ROUTE_TITLES = {
  '/': 'Today',
  '/learn': 'Learn',
  '/quiz': 'Quiz',
  '/review': 'Review',
  '/stats': 'Statistics',
  '/store': 'Store',
  '/leaderboard': 'Leaderboard',
  '/profile': 'Profile',
  '/licenses': 'Data sources and licenses',
  '/login': 'Log in',
  '/register': 'Create account',
  '/forgot-password': 'Forgot password',
  '/reset-password': 'Reset password',
  '/kitchen-sink': 'Kitchen sink',
};

function titleForPath(pathname) {
  if (pathname.startsWith('/kanji/')) return null; // KanjiDetail sets its own title
  if (pathname.startsWith('/quiz/play/')) return 'Quiz';
  return ROUTE_TITLES[pathname] ?? 'Kanji Garden';
}

function RouteTitle() {
  const { pathname } = useLocation();
  useDocumentTitle(titleForPath(pathname));
  return null;
}

/** Reset the crash boundary whenever the route changes. */
function RouteErrorBoundary({ children }) {
  const { pathname } = useLocation();
  return <AppErrorBoundary resetKey={pathname}>{children}</AppErrorBoundary>;
}

/** Route-level lazy fallback (§2.12) — mirrors the page skeleton rhythm. */
function RouteFallback() {
  return (
    <main id="main" className="mx-auto w-full max-w-app px-4 pb-24 pt-6 md:px-6 md:py-8 lg:px-8">
      <div className="space-y-4">
        <Skeleton className="h-9 w-40" />
        <Skeleton className="h-48 rounded-card" />
        <Skeleton className="h-64 rounded-card" />
      </div>
    </main>
  );
}

export default function App() {
  const themePreference = useAuth((state) => state.user?.preferences?.theme ?? 'auto');

  useEffect(() => {
    useAuth.getState().hydrate();
  }, []);

  useEffect(() => {
    applyTheme(themePreference);
    return themePreference === 'auto' ? watchSystemTheme(() => applyTheme('auto')) : undefined;
  }, [themePreference]);

  return (
    <ToastProvider>
      <BrowserRouter>
        <CanonicalLink />
        <RouteTitle />
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <RouteErrorBoundary>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route
                path="/login"
                element={
                  <RedirectIfAuthed>
                    <Login />
                  </RedirectIfAuthed>
                }
              />
              <Route
                path="/register"
                element={
                  <RedirectIfAuthed>
                    <Register />
                  </RedirectIfAuthed>
                }
              />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route
                element={
                  <RequireAuth>
                    <ServerStateProvider>
                      <AppShell />
                    </ServerStateProvider>
                  </RequireAuth>
                }
              >
                <Route path="/" element={<Dashboard />} />
                <Route path="/learn" element={<Learn />} />
                <Route path="/kanji/:character" element={<KanjiDetail />} />
                <Route path="/quiz" element={<QuizHub />} />
                <Route path="/licenses" element={<Licenses />} />
                <Route path="/stats" element={<Stats />} />
                <Route path="/store" element={<Store />} />
                <Route path="/leaderboard" element={<Leaderboard />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/settings" element={<Navigate to="/profile?tab=settings" replace />} />
              </Route>
              {/* /review is full-screen (§7.2): gated, but outside the shell —
                  global chrome is replaced by the session's own top bar. */}
              <Route
                path="/review"
                element={
                  <RequireAuth>
                    <ServerStateProvider>
                      <Review />
                    </ServerStateProvider>
                  </RequireAuth>
                }
              />
              {/* /quiz/play/:mode is full-screen too (§7.6) — the hub (/quiz)
                  stays inside the shell. */}
              <Route
                path="/quiz/play/:mode"
                element={
                  <RequireAuth>
                    <ServerStateProvider>
                      <QuizSession />
                    </ServerStateProvider>
                  </RequireAuth>
                }
              />
              {isDev ? <Route path="/kitchen-sink" element={<KitchenSink />} /> : null}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </RouteErrorBoundary>
      </BrowserRouter>
    </ToastProvider>
  );
}
