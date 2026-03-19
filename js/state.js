// GuruSetu — Single Source of Truth
// All state flows through this module. Every page imports this.

const GS = (function () {
  const PFX = 'gs_';

  function _get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(PFX + key);
      return raw !== null ? JSON.parse(raw) : fallback;
    } catch { return fallback; }
  }

  function _set(key, val) {
    localStorage.setItem(PFX + key, JSON.stringify(val));
    document.dispatchEvent(new CustomEvent('gs:statechange', { detail: { key, val } }));
  }

  function _del(key) { localStorage.removeItem(PFX + key); }

  return {
    // ── GOAL ───────────────────────────────────────────
    get goal() { return _get('goal', ''); },
    setGoal(v) { _set('goal', v); },

    // ── MENTORS (all matched options) ───────────────────
    get mentors() { return _get('mentors', []); },
    setMentors(v) { _set('mentors', v); },

    // ── SELECTED MENTOR (explicitly chosen by user) ─────
    get selectedMentor() {
      return _get('selected_mentor', null) || (this.mentors[0] || null);
    },
    setSelectedMentor(m) { _set('selected_mentor', m); },

    // ── ROADMAP ─────────────────────────────────────────
    get roadmap() { return _get('roadmap', null); },
    setRoadmap(v) { _set('roadmap', v); },

    // ── PROGRESS (array of "wi-ti" strings) ─────────────
    get progress() { return _get('progress', []); },
    setProgress(v) { _set('progress', v); },
    toggleTask(key) {
      const p = [...this.progress];
      const idx = p.indexOf(key);
      if (idx > -1) p.splice(idx, 1); else p.push(key);
      _set('progress', p);
      return p;
    },
    taskDone(key) { return this.progress.includes(key); },

    // ── BOOKINGS ────────────────────────────────────────
    get bookings() { return _get('bookings', []); },
    addBooking(b) {
      const bk = this.bookings;
      bk.push({ ...b, id: Date.now(), createdAt: new Date().toISOString() });
      _set('bookings', bk);
    },

    // ── CHAT HISTORY (per-context key) ──────────────────
    getChatHistory(ctx) { return _get('chat_' + ctx, []); },
    pushChatMessage(ctx, role, content) {
      const h = this.getChatHistory(ctx);
      h.push({ role, content });
      if (h.length > 24) h.splice(0, h.length - 24); // keep last 24
      _set('chat_' + ctx, h);
    },
    clearChat(ctx) { _del('chat_' + ctx); },

    // ── TRACK ───────────────────────────────────────────
    get trackStarted() { return _get('track_started', null); },
    startTrack() { _set('track_started', Date.now()); },

    // ── DERIVED STATS ────────────────────────────────────
    get progressPct() {
      const rm = this.roadmap;
      if (!rm?.weeks) return 0;
      const all = rm.weeks.flatMap((w, i) => w.tasks.map((_, ti) => `${i}-${ti}`));
      const done = this.progress.filter(k => all.includes(k));
      return all.length ? Math.round((done.length / all.length) * 100) : 0;
    },
    get completedTasks() {
      const rm = this.roadmap;
      if (!rm?.weeks) return 0;
      const all = rm.weeks.flatMap((w, i) => w.tasks.map((_, ti) => `${i}-${ti}`));
      return this.progress.filter(k => all.includes(k)).length;
    },
    get completedWeeks() {
      const rm = this.roadmap;
      if (!rm?.weeks) return 0;
      return rm.weeks.filter((w, i) => {
        const keys = w.tasks.map((_, ti) => `${i}-${ti}`);
        return keys.every(k => this.progress.includes(k));
      }).length;
    },

    // ── CLEAR ────────────────────────────────────────────
    clearAll() {
      ['goal','mentors','selected_mentor','roadmap','progress','track_started'].forEach(_del);
    }
  };
})();

window.GS = GS;
