import { useCallback, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { WifiOff } from 'lucide-react';
import { useAuth } from '../stores/auth.js';
import { loadJapaneseFonts } from '../lib/japaneseFonts.js';
import { Button } from './ui/Button.jsx';
import { ShellSkeleton } from './ShellSkeleton.jsx';

/**
 * Shown when a session hint exists but the profile request could not reach the
 * server. This is deliberately not the login screen: the session may be valid,
 * the device is simply offline (or the API is temporarily down).
 */
function OfflineGate() {
  const hydrate = useAuth((s) => s.hydrate);
  const [retrying, setRetrying] = useState(false);

  const retry = useCallback(async () => {
    setRetrying(true);
    await hydrate();
    setRetrying(false);
  }, [hydrate]);

  useEffect(() => {
    const onOnline = () => {
      if (useAuth.getState().status === 'offline') hydrate();
    };
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [hydrate]);

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-line-subtle bg-canvas">
        <div className="mx-auto flex h-14 max-w-app items-center px-4 md:h-16 md:px-6 lg:px-8">
          <span className="font-display text-lg font-semibold text-ink-primary">Kanji Garden</span>
        </div>
      </header>
      <main
        id="main"
        className="mx-auto flex min-h-[60vh] w-full max-w-[560px] flex-col items-center justify-center px-4 py-16 text-center"
      >
        <div
          role="status"
          className="w-full rounded-card border border-line-subtle bg-surface p-8 shadow-sm"
        >
          <WifiOff size={36} aria-hidden="true" className="mx-auto text-ink-muted" />
          <h1 className="mt-4 font-display text-2xl font-semibold text-ink-primary">
            You&apos;re offline
          </h1>
          <p className="mx-auto mt-2 max-w-[420px] text-sm text-ink-secondary">
            Kanji Garden couldn&apos;t restore your session without a connection. Your account is
            still signed in on this device, and any saved reviews will sync when you reconnect.
          </p>
          <div className="mt-5">
            <Button onClick={retry} disabled={retrying}>
              {retrying ? 'Reconnecting…' : 'Try again'}
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}

/** Auth gate: loading -> skeleton shell, offline -> retry gate, guest -> /login. */
export function RequireAuth({ children }) {
  const status = useAuth((s) => s.status);

  // D28: the full JP sheets only matter once gated kanji content renders.
  useEffect(() => {
    if (status === 'authed') loadJapaneseFonts();
  }, [status]);

  if (status === 'loading') return <ShellSkeleton />;
  if (status === 'offline') return <OfflineGate />;
  if (status === 'guest') return <Navigate to="/login" replace />;
  return children;
}

/** Login/register redirect away when already signed in. */
export function RedirectIfAuthed({ children }) {
  const status = useAuth((s) => s.status);
  if (status === 'loading') return <ShellSkeleton />;
  if (status === 'authed') return <Navigate to="/" replace />;
  if (status === 'offline') return <OfflineGate />;
  return children;
}
