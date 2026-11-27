import { cn } from '../../lib/cn.js';

/**
 * Accessible progress bar. The visible track is 4px by default; callers can
 * pass `size="md"` for thicker variants. `label` is required so the bar never
 * reaches assistive technology unnamed.
 */
export function ProgressBar({
  label,
  value = 0,
  max = 100,
  valueText,
  className,
  barClassName,
  size = 'sm',
}) {
  const safeMax = max > 0 ? max : 100;
  const safeValue = Math.min(Math.max(value, 0), safeMax);
  const percent = (safeValue / safeMax) * 100;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={Math.round(safeMax)}
      aria-valuenow={Math.round(safeValue)}
      aria-valuetext={valueText}
      className={cn(
        'w-full overflow-hidden rounded-full bg-line-subtle',
        size === 'md' ? 'h-2' : 'h-1',
        className
      )}
    >
      <div
        className={cn(
          'h-full bg-vermillion transition-[width] duration-200 ease-out',
          barClassName
        )}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
