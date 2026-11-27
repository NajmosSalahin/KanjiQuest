import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

vi.mock('../lib/api.js', () => ({ api: vi.fn() }));
vi.mock('../lib/japaneseFonts.js', () => ({ loadJapaneseFonts: vi.fn() }));

import { api } from '../lib/api.js';
import { useAuth } from '../stores/auth.js';
import { RequireAuth } from './guards.jsx';

function renderGuarded() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route
          path="/"
          element={
            <RequireAuth>
              <div>protected garden</div>
            </RequireAuth>
          }
        />
        <Route path="/login" element={<div>login screen</div>} />
      </Routes>
    </MemoryRouter>
  );
}

beforeEach(() => {
  api.mockReset();
  document.cookie = 'kg_session=1; path=/';
  useAuth.setState({ status: 'guest', user: null, gamification: null });
});

afterEach(() => {
  document.cookie = 'kg_session=; Max-Age=0; path=/';
});

describe('RequireAuth', () => {
  it('shows the offline gate instead of redirecting when the session check fails', () => {
    useAuth.setState({ status: 'offline' });
    renderGuarded();

    expect(screen.getByRole('heading', { name: "You're offline" })).toBeTruthy();
    expect(screen.queryByText('login screen')).toBeNull();
    expect(screen.queryByText('protected garden')).toBeNull();
  });

  it('retries hydration from the gate and enters the garden on success', async () => {
    const user = userEvent.setup();
    useAuth.setState({ status: 'offline' });
    api.mockResolvedValue({
      user: { id: 'u1', displayName: 'Rina', timezone: 'Asia/Tokyo' },
      gamification: { totalXP: 10, currentStreak: 1, coins: 0 },
    });
    renderGuarded();

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('protected garden')).toBeTruthy();
    expect(useAuth.getState().status).toBe('authed');
  });

  it('retries automatically when the browser comes back online', async () => {
    useAuth.setState({ status: 'offline' });
    api.mockResolvedValue({
      user: { id: 'u1', displayName: 'Rina', timezone: 'Asia/Tokyo' },
      gamification: { totalXP: 10, currentStreak: 1, coins: 0 },
    });
    renderGuarded();

    window.dispatchEvent(new Event('online'));

    await waitFor(() => expect(screen.getByText('protected garden')).toBeTruthy());
  });

  it('still redirects guests to /login', () => {
    useAuth.setState({ status: 'guest' });
    renderGuarded();
    expect(screen.getByText('login screen')).toBeTruthy();
  });
});
