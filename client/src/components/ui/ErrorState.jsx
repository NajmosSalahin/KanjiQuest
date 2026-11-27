import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from './Button.jsx';
import { cn } from '../../lib/cn.js';

/**
 * ErrorState — the shared failed-query surface. Always names what could not
 * load and offers an explicit retry; never falls through to an "empty" state.
 */
export function ErrorState({
  headline = 'Something did not load',
  description,
  onRetry,
  retryLabel = 'Retry',
  className,
  compact = false,
}) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center rounded-card border border-line-subtle bg-surface text-center shadow-sm',
        compact ? 'gap-2 p-5' : 'gap-4 p-10',
        className
      )}
    >
      <AlertTriangle size={compact ? 24 : 32} aria-hidden="true" className="text-persimmon" />
      <h2
        className={cn(
          'font-display font-medium text-ink-primary',
          compact ? 'text-base' : 'text-2xl'
        )}
      >
        {headline}
      </h2>
      {description ? (
        <p
          className={cn('text-sm text-ink-secondary', compact ? 'max-w-[340px]' : 'max-w-[420px]')}
        >
          {description}
        </p>
      ) : null}
      {onRetry ? (
        <Button variant={compact ? 'ghost' : 'outline'} onClick={onRetry}>
          <RefreshCw size={14} aria-hidden="true" />
          {retryLabel}
        </Button>
      ) : null}
    </div>
  );
}
