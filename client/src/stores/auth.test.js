import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('../lib/api.js', () => ({ api: vi.fn() }));

import { api } from '../lib/api.js';
import { useAuth } from './auth.js';

const USER = { id: 'u1', displayName: 'Rina', timezone: 'Asia/Tokyo' };
const GAMIFICATION = { totalXP: 120, currentStreak: 3, coins: 40 };

function setSessionHint() {
  document.cookie = 'kg_session=1; path=/';
}

beforeEach(() => {
  api.mockReset();
  document.cookie = 'kg_session=; Max-Age=0; path=/';
  useAuth.setState({ status: 'guest', user: null, gamification: null });
});

afterEach(() => {
  document.cookie = 'kg_session=; Max-Age=0; path=/';
});

describe('auth.hydrate()', () => {
  it('treats a missing session hint as a guest without calling the API', async () => {
    await useAuth.getState().hydrate();
    expect(api).not.toHaveBeenCalled();
    expect(useAuth.getState().status).toBe('guest');
  });

  it('restores the session when /users/me succeeds', async () => {
    setSessionHint();
    api.mockResolvedValue({ user: USER, gamification: GAMIFICATION });

    await useAuth.getState().hydrate();

    expect(api).toHaveBeenCalledWith('/users/me');
    expect(useAuth.getState().status).toBe('authed');
    expect(useAuth.getState().user).toEqual(USER);
  });

  it('signs out only on an explicit 401 or 403', async () => {
    setSessionHint();
    useAuth.setState({ status: 'loading' });
    api.mockRejectedValueOnce(Object.assign(new Error('Unauthorized'), { status: 401 }));

    await useAuth.getState().hydrate();
    expect(useAuth.getState().status).toBe('guest');

    setSessionHint();
    useAuth.setState({ status: 'loading' });
    api.mockRejectedValueOnce(Object.assign(new Error('Forbidden'), { status: 403 }));

    await useAuth.getState().hydrate();
    expect(useAuth.getState().status).toBe('guest');
  });

  it('keeps the session and reports offline for a network failure', async () => {
    setSessionHint();
    useAuth.setState({ status: 'loading' });
    api.mockRejectedValueOnce(new TypeError('Failed to fetch'));

    await useAuth.getState().hydrate();

    expect(useAuth.getState().status).toBe('offline');
    expect(useAuth.getState().user).toBeNull();
  });

  it('reports offline for a server fault', async () => {
    setSessionHint();
    useAuth.setState({ status: 'loading' });
    api.mockRejectedValueOnce(Object.assign(new Error('Server error'), { status: 503 }));

    await useAuth.getState().hydrate();

    expect(useAuth.getState().status).toBe('offline');
  });

  it('never demotes an already-loaded user when a refresh fails', async () => {
    useAuth.setState({ status: 'authed', user: USER, gamification: GAMIFICATION });
    setSessionHint();
    api.mockRejectedValueOnce(new TypeError('Failed to fetch'));

    await useAuth.getState().hydrate();

    expect(useAuth.getState().status).toBe('authed');
    expect(useAuth.getState().user).toEqual(USER);
  });
});
