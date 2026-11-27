import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppShell } from './AppShell.jsx';
import { ToastProvider } from './ui/Toast.jsx';
import { useAuth } from '../stores/auth.js';

function renderShell() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <MemoryRouter>
          <AppShell />
        </MemoryRouter>
      </ToastProvider>
    </QueryClientProvider>
  );
}

beforeEach(() => {
  useAuth.setState({
    status: 'authed',
    user: { id: 'u1', displayName: 'Rina Kobayashi', avatarUrl: null },
    gamification: { totalXP: 1240, currentStreak: 12, coins: 50, currentLevel: 2 },
  });
});

describe('AppShell chrome (§7)', () => {
  it('renders wordmark, section links, streak, and XP', () => {
    renderShell();
    expect(screen.getByText('Kanji Garden')).toBeDefined();
    expect(screen.getByText('植物')).toBeDefined();
    expect(screen.getByRole('link', { name: 'Kanji Garden home' })).toBeDefined();
    const sections = screen.getByRole('navigation', { name: 'Sections' });
    for (const label of ['Dashboard', 'Learn', 'Review', 'Quiz', 'Stats']) {
      expect(sections.textContent).toContain(label);
    }
    expect(screen.getByText('12')).toBeDefined();
    expect(screen.getByText('1,240')).toBeDefined();
  });

  it('renders the mobile bottom tab bar (§7 chrome)', () => {
    renderShell();
    const tabs = screen.getByRole('navigation', { name: 'Primary' });
    expect(tabs.textContent).toContain('Home');
    expect(tabs.textContent).toContain('Learn');
    expect(tabs.textContent).toContain('Review');
    expect(tabs.textContent).toContain('Stats');
    expect(tabs.textContent).toContain('Profile');
  });

  it('footer carries the KanjiVG copyright notice and licenses link', () => {
    renderShell();
    expect(
      screen.getByText(/KanjiVG © Ulrich Apel and contributors, CC BY-SA 3\.0\./)
    ).toBeTruthy();
    const link = screen.getByRole('link', { name: /data sources and licenses/i });
    expect(link.getAttribute('href')).toBe('/licenses');
  });

  it('profile menu signs out via the store', async () => {
    const user = userEvent.setup();
    renderShell();
    await user.click(screen.getByRole('button', { name: /Profile menu/ }));
    const menu = screen.getByRole('menu');
    expect(menu.textContent).toContain('Profile');
    expect(menu.textContent).toContain('Store');
    expect(menu.textContent).toContain('Leaderboard');
    expect(menu.textContent).toContain('Settings');
    await user.click(screen.getByRole('menuitem', { name: /sign out/i }));
    // logout() hits the API; the store flips to guest regardless (finally block).
    await waitFor(() => expect(useAuth.getState().status).toBe('guest'));
  });

  it('profile menu follows the ARIA menu keyboard contract', async () => {
    const user = userEvent.setup();
    renderShell();
    const trigger = screen.getByRole('button', { name: /Profile menu/ });

    await user.click(trigger);
    const items = screen.getAllByRole('menuitem');
    expect(document.activeElement).toBe(items[0]);

    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(items[1]);
    await user.keyboard('{End}');
    expect(document.activeElement).toBe(items[items.length - 1]);
    await user.keyboard('{Home}');
    expect(document.activeElement).toBe(items[0]);

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('closes the profile menu on an outside pointer press', async () => {
    const user = userEvent.setup();
    renderShell();
    await user.click(screen.getByRole('button', { name: /Profile menu/ }));
    expect(screen.getByRole('menu')).toBeTruthy();

    await user.click(document.body);
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('mobile menu closes with Escape and returns focus to its trigger', async () => {
    const user = userEvent.setup();
    renderShell();
    const trigger = screen.getByRole('button', { name: 'Open menu' });

    await user.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    const firstLink = within(document.getElementById('mobile-menu')).getByRole('link', {
      name: 'Dashboard',
    });
    expect(document.activeElement).toBe(firstLink);

    await user.keyboard('{Escape}');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger);
  });
});
