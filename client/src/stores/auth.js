import { create } from 'zustand';
import { api } from '../lib/api.js';

/** Auth session state. Tokens live in httpOnly cookies — the store only
 *  mirrors the server's view (GET /users/me on hydrate). `kg_session` is a
 *  readable hint cookie set with the real session so first-time visitors can
 *  go straight to /login without an anonymous 401 round trip. */
const SESSION_HINT_COOKIE = 'kg_session';

function hasSessionHint() {
  if (typeof document === 'undefined') return false;
  return document.cookie.split('; ').includes(`${SESSION_HINT_COOKIE}=1`);
}

export const useAuth = create((set) => ({
  // 'offline' means the session hint exists but /users/me could not be
  // reached (network error or server fault) — the user is not signed out.
  status: hasSessionHint() ? 'loading' : 'guest', // 'loading' | 'authed' | 'guest' | 'offline'
  user: null,
  gamification: null,

  applySession(data) {
    set({ status: 'authed', user: data.user, gamification: data.gamification });
  },

  /** Partial gamification refresh after awarding XP (reviews, Phase 3). */
  mergeGamification(partial) {
    set((state) => ({ gamification: { ...state.gamification, ...partial } }));
  },

  /** Partial user refresh after profile/settings/avatar updates. */
  mergeUser(partial) {
    set((state) => ({ user: { ...state.user, ...partial } }));
  },

  async hydrate() {
    if (!hasSessionHint()) {
      set({ status: 'guest', user: null, gamification: null });
      return;
    }
    try {
      const data = await api('/users/me');
      set({ status: 'authed', user: data.user, gamification: data.gamification });
    } catch (err) {
      // Only an explicit auth rejection signs the user out. A dropped
      // connection or a 5xx must not destroy a valid session on reload.
      if (err?.status === 401 || err?.status === 403) {
        set({ status: 'guest', user: null, gamification: null });
      } else {
        set((state) => (state.user ? state : { status: 'offline' }));
      }
    }
  },

  async login(email, password) {
    const data = await api('/auth/login', { method: 'POST', body: { email, password } });
    set({ status: 'authed', user: data.user, gamification: data.gamification });
    return data;
  },

  async register(payload) {
    const body = {
      ...payload,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    };
    const data = await api('/auth/register', { method: 'POST', body });
    set({ status: 'authed', user: data.user, gamification: data.gamification });
    return data;
  },

  async logout() {
    try {
      await api('/auth/logout', { method: 'POST' });
    } catch {
      // Best effort: even if the request fails (offline, server down), the
      // local session state always drops to guest.
    }
    try {
      // D28: the query cache is a singleton, so clear it before another
      // account can sign in on the same tab. Dynamic import keeps Query off
      // the login first paint.
      const { clearServerState } = await import('../components/ServerStateProvider.jsx');
      clearServerState();
    } catch {
      // The provider may never have loaded; a reload clears memory anyway.
    }
    set({ status: 'guest', user: null, gamification: null });
  },
}));
