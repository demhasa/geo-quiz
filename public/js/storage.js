/*
 * Storage helpers
 * ---------------
 * SafeStorage: localStorage that never throws (private mode, blocked cookies…)
 * QuizStore:   saves results + reads the leaderboard.
 *   - "server" mode: talks to server.py, which writes data/results.json
 *   - "local"  mode: used when the page is opened without the server
 *                    (results are kept in this browser only)
 */
window.SafeStorage = {
  get(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  },
  set(key, value) {
    try { window.localStorage.setItem(key, value); return true; } catch (e) { return false; }
  },
  getJSON(key, fallback) {
    const raw = this.get(key);
    if (raw == null) return fallback;
    try { return JSON.parse(raw); } catch (e) { return fallback; }
  },
  setJSON(key, value) {
    return this.set(key, JSON.stringify(value));
  }
};

window.QuizStore = (() => {
  'use strict';

  const LOCAL_RESULTS_KEY = 'kgq.localResults.v1';
  const PENDING_KEY = 'kgq.pendingResults.v1';
  const LEADERBOARD_SIZE = 10;

  let modePromise = null;

  /* ---------- shared ranking rules (same as server.py) ---------- */

  // More correct answers first, then the faster time, then whoever was first.
  function compareResults(a, b) {
    return (b.correct - a.correct) ||
      (a.timeSeconds - b.timeSeconds) ||
      String(a.date).localeCompare(String(b.date));
  }

  const nameKey = (name) => String(name).toLowerCase();

  // Best game of every player, sorted.
  function buildBoard(results) {
    const best = new Map();
    const games = new Map();
    for (const r of results) {
      if (!isValidRecord(r)) continue;
      const key = nameKey(r.name);
      games.set(key, (games.get(key) || 0) + 1);
      const current = best.get(key);
      if (!current || compareResults(r, current) < 0) best.set(key, r);
    }
    const rows = [...best.entries()].map(([key, r]) => ({
      name: r.name,
      correct: r.correct,
      total: r.total,
      timeSeconds: r.timeSeconds,
      date: r.date,
      games: games.get(key)
    }));
    rows.sort(compareResults);
    let totalGames = 0;
    games.forEach((n) => { totalGames += n; });
    return { rows, games: totalGames };
  }

  function isValidRecord(r) {
    return r && typeof r.name === 'string' && r.name.trim() !== '' &&
      Number.isInteger(r.correct) && Number.isInteger(r.total) && r.total > 0 &&
      r.correct >= 0 && r.correct <= r.total &&
      typeof r.timeSeconds === 'number' && isFinite(r.timeSeconds) &&
      typeof r.date === 'string';
  }

  function rankOf(rows, name) {
    const key = nameKey(name);
    const index = rows.findIndex((row) => nameKey(row.name) === key);
    return index === -1 ? null : index + 1;
  }

  /* ---------- server mode ---------- */

  function fetchJSON(url, options = {}, timeoutMs = 5000) {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    const headers = { Accept: 'application/json' };
    if (options.body) headers['Content-Type'] = 'application/json';
    return fetch(url, {
      method: options.method || 'GET',
      body: options.body,
      headers,
      cache: 'no-store',
      signal: controller ? controller.signal : undefined
    })
      .then(async (response) => {
        const data = await response.json().catch(() => null);
        if (!response.ok) {
          const error = new Error((data && data.error) || `Gabim i serverit (${response.status})`);
          error.status = response.status;
          throw error;
        }
        return data;
      })
      .finally(() => { if (timer) clearTimeout(timer); });
  }

  function getMode() {
    if (!modePromise) {
      const check = location.protocol === 'file:'
        ? Promise.resolve('local')
        : fetchJSON('api/health', {}, 2500)
          .then((data) => (data && data.ok ? 'server' : 'local'))
          .catch(() => 'local');
      modePromise = check.then((mode) => {
        if (mode === 'server') flushPending();
        return mode;
      });
    }
    return modePromise;
  }

  // Results that could not reach the server (it was stopped mid-game) wait here.
  async function flushPending() {
    const pending = SafeStorage.getJSON(PENDING_KEY, []);
    if (!Array.isArray(pending) || pending.length === 0) return;
    const stillPending = [];
    for (const result of pending) {
      try {
        await fetchJSON('api/results', { method: 'POST', body: JSON.stringify(result) });
      } catch (error) {
        if (!error.status) stillPending.push(result); // network problem: try again later
      }
    }
    SafeStorage.setJSON(PENDING_KEY, stillPending);
  }

  /* ---------- local mode ---------- */

  function readLocal() {
    const list = SafeStorage.getJSON(LOCAL_RESULTS_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function makeId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  /* ---------- public API ---------- */

  async function getLeaderboard() {
    const mode = await getMode();
    if (mode === 'server') {
      const data = await fetchJSON('api/leaderboard');
      return { mode, leaderboard: data.leaderboard, players: data.players, games: data.games };
    }
    const board = buildBoard(readLocal());
    return {
      mode,
      leaderboard: board.rows.slice(0, LEADERBOARD_SIZE),
      players: board.rows.length,
      games: board.games
    };
  }

  async function getPlayer(name) {
    const mode = await getMode();
    if (mode === 'server') {
      return fetchJSON('api/player?name=' + encodeURIComponent(name));
    }
    const board = buildBoard(readLocal());
    const rank = rankOf(board.rows, name);
    if (!rank) return { found: false, name };
    const row = board.rows[rank - 1];
    return { found: true, name: row.name, games: row.games, best: row, rank };
  }

  /**
   * Saves one finished game.
   * Resolves to { status: 'saved' | 'pending' | 'error', mode, rank, isPersonalBest, isFirstGame, message }
   */
  async function saveResult(result) {
    const mode = await getMode();

    if (mode === 'server') {
      try {
        const data = await fetchJSON('api/results', { method: 'POST', body: JSON.stringify(result) });
        return {
          status: 'saved', mode,
          rank: data.rank, isPersonalBest: data.isPersonalBest, isFirstGame: data.isFirstGame
        };
      } catch (error) {
        if (error.status) return { status: 'error', mode, message: error.message };
        const pending = SafeStorage.getJSON(PENDING_KEY, []);
        const list = Array.isArray(pending) ? pending : [];
        list.push(result);
        SafeStorage.setJSON(PENDING_KEY, list);
        modePromise = null; // check the server again next time
        return { status: 'pending', mode };
      }
    }

    const results = readLocal();
    const key = nameKey(result.name);
    const previous = results.filter((r) => isValidRecord(r) && nameKey(r.name) === key);
    const previousBest = previous.slice().sort(compareResults)[0] || null;
    const record = {
      id: makeId(),
      name: result.name,
      correct: result.correct,
      total: result.total,
      percent: Math.round((result.correct / result.total) * 100),
      timeSeconds: result.timeSeconds,
      bestStreak: result.bestStreak,
      date: new Date().toISOString()
    };
    results.push(record);
    if (!SafeStorage.setJSON(LOCAL_RESULTS_KEY, results)) {
      return { status: 'error', mode, message: 'Ky shfletues nuk lejon ruajtjen.' };
    }
    const board = buildBoard(results);
    return {
      status: 'saved', mode,
      rank: rankOf(board.rows, record.name),
      isPersonalBest: !previousBest || compareResults(record, previousBest) < 0,
      isFirstGame: !previousBest
    };
  }

  return { getMode, getLeaderboard, getPlayer, saveResult };
})();
