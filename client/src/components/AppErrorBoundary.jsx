import { Component } from 'react';
import { Button } from './ui/Button.jsx';

/**
 * Last-resort render boundary. Expected API failures are handled per page;
 * this only catches a render crash so one bad payload cannot blank the app.
 */
export class AppErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // Keep the stack in the console for local debugging / error reporting.
    console.error('Kanji Garden render error', error, info?.componentStack);
  }

  componentDidUpdate(previous) {
    if (previous.resetKey !== this.props.resetKey && this.state.error) {
      this.setState({ error: null });
    }
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <main
        id="main"
        className="mx-auto flex min-h-[60vh] w-full max-w-[560px] flex-col items-center justify-center px-4 py-16 text-center"
      >
        <div
          role="alert"
          className="w-full rounded-card border border-line-subtle bg-surface p-8 shadow-sm"
        >
          <h1 className="font-display text-2xl font-semibold text-ink-primary">
            Something went wrong
          </h1>
          <p className="mx-auto mt-2 max-w-[420px] text-sm text-ink-secondary">
            This page hit an unexpected error. Your reviews and progress are safe. Reload the page
            or return to Today to keep going.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Button onClick={() => window.location.reload()}>Reload page</Button>
            <Button variant="outline" onClick={() => window.location.assign('/')}>
              Back to Today
            </Button>
          </div>
        </div>
      </main>
    );
  }
}
