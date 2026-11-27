import { cn } from '../../lib/cn.js';

/**
 * Persistent polite announcement region. Render it once per session screen so
 * the node survives question/card changes; update `message` when the server
 * confirms an answer or a card is revealed.
 */
export function LiveRegion({ message = '', className, assertive = false }) {
  return (
    <p
      role="status"
      aria-live={assertive ? 'assertive' : 'polite'}
      aria-atomic="true"
      className={cn('sr-only', className)}
    >
      {message}
    </p>
  );
}
