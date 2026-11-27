import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('../lib/api.js', () => ({ api: vi.fn() }));

import { api } from '../lib/api.js';
import Licenses from './Licenses.jsx';

const DATA = {
  notice: 'Kanji Garden is built on open data. Please keep these attributions with any reuse.',
  sources: [
    {
      name: 'KanjiVG',
      license: 'CC BY-SA 3.0',
      description: 'Stroke-order vector data for kanji.',
      attribution: 'Ulrich Apel and contributors',
      url: 'https://kanjivg.tagaini.net/',
    },
    {
      name: 'JMdict',
      license: 'CC BY-SA 4.0',
      description: 'Japanese dictionary entries.',
      attribution: 'Electronic Dictionary Research and Development Group',
      url: 'https://www.edrdg.org/jmdict/',
    },
  ],
};

function renderLicenses() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <Licenses />
    </QueryClientProvider>
  );
}

beforeEach(() => {
  api.mockReset();
  api.mockResolvedValue(DATA);
});

describe('Data sources and licenses (§5.8)', () => {
  it('renders the notice and every source with safe external links', async () => {
    renderLicenses();

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Data sources and licenses' })
    ).toBeTruthy();
    expect(screen.getByText(DATA.notice)).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: 'KanjiVG' })).toBeTruthy();
    expect(screen.getByText('CC BY-SA 3.0')).toBeTruthy();
    expect(screen.getByText('Ulrich Apel and contributors')).toBeTruthy();

    const link = screen.getByRole('link', { name: 'https://kanjivg.tagaini.net/' });
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toContain('noopener');
    expect(link.getAttribute('rel')).toContain('noreferrer');
  });

  it('handles an empty or partial payload without inventing entries', async () => {
    api.mockResolvedValue({ sources: [] });
    renderLicenses();

    expect(await screen.findByText('No license entries are available yet.')).toBeTruthy();
    expect(screen.queryByRole('heading', { level: 2 })).toBeNull();
  });

  it('shows a retryable error instead of the empty state', async () => {
    const user = userEvent.setup();
    api.mockRejectedValueOnce(new Error('offline'));
    renderLicenses();

    expect(await screen.findByText('Licenses could not be loaded')).toBeTruthy();
    expect(screen.queryByText('No license entries are available yet.')).toBeNull();

    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByRole('heading', { name: 'KanjiVG' })).toBeTruthy();
  });
});
