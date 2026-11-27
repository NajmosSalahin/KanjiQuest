import { cn } from '../../lib/cn.js';

/**
 * Chart wrapper for Recharts. The visual SVG is hidden from assistive tech;
 * the figcaption + optional summary + collapsed data table carry the same
 * information in text.
 */
export function ChartFigure({ caption, summary, children, table, className }) {
  return (
    <figure className={cn('min-w-0', className)}>
      <figcaption className="sr-only">{caption}</figcaption>
      {summary ? <p className="sr-only">{summary}</p> : null}
      <div aria-hidden="true">{children}</div>
      {table ? <ChartDataTable {...table} /> : null}
    </figure>
  );
}

export function ChartDataTable({ label, columns = [], rows = [], summary }) {
  if (!rows.length) return null;

  return (
    <details className="mt-3 text-sm">
      <summary className="cursor-pointer select-none text-xs text-ink-muted underline-offset-4 hover:text-ink-secondary hover:underline">
        View data table
      </summary>
      {summary ? <p className="mt-2 text-xs text-ink-secondary">{summary}</p> : null}
      <div className="mt-2 overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <caption className="sr-only">{label}</caption>
          <thead>
            <tr className="border-b border-line-subtle">
              {columns.map((column) => (
                <th
                  key={column}
                  scope="col"
                  className="py-1.5 pr-3 font-mono font-medium text-ink-secondary"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index} className="border-b border-line-subtle last:border-0">
                {row.map((cell, cellIndex) => (
                  <td
                    key={cellIndex}
                    className={cn(
                      'py-1.5 pr-3',
                      cellIndex === 0 ? 'text-ink-secondary' : 'font-mono text-ink-primary'
                    )}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
