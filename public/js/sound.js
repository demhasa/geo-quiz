/*
 * Tiny sound effects made with the Web Audio API (no sound files needed).
 */
window.Sound = (() => {
  'use strict';

  const MUTE_KEY = 'kgq.muted';
  let muted = SafeStorage.get(MUTE_KEY) === '1';
  let ctx = null;
  let master = null;

  function audio() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        ctx = new AudioCtx();
        master = ctx.createGain();
        master.gain.value = 0.55;
        master.connect(ctx.destination);
      } catch (e) {
        ctx = null;
        return null;
      }
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function note(freq, delay, duration, opts = {}) {
    const c = audio();
    if (!c) return;
    const { type = 'sine', volume = 0.2, slideTo = null } = opts;
    const start = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(master);
    osc.start(start);
    osc.stop(start + duration + 0.05);
  }

  const melody = (notes, type, volume) =>
    notes.forEach(([freq, delay, duration]) => note(freq, delay, duration, { type, volume }));

  return {
    click() { note(660, 0, 0.08, { type: 'triangle', volume: 0.12 }); },
    count() { note(523.25, 0, 0.18, { type: 'triangle', volume: 0.2 }); },
    go() { melody([[783.99, 0, 0.12], [1046.5, 0.1, 0.35]], 'triangle', 0.22); },
    tick() { note(1046.5, 0, 0.06, { type: 'sine', volume: 0.1 }); },
    correct() {
      melody([[523.25, 0, 0.16], [659.25, 0.08, 0.16], [783.99, 0.16, 0.16], [1046.5, 0.24, 0.3]], 'triangle', 0.2);
    },
    wrong() {
      note(233, 0, 0.22, { type: 'square', volume: 0.06, slideTo: 180 });
      note(175, 0.2, 0.35, { type: 'square', volume: 0.06, slideTo: 120 });
    },
    timeUp() {
      note(440, 0, 0.18, { type: 'sawtooth', volume: 0.06 });
      note(330, 0.2, 0.4, { type: 'sawtooth', volume: 0.06, slideTo: 220 });
    },
    fanfare() {
      melody([
        [523.25, 0, 0.15], [659.25, 0.15, 0.15], [783.99, 0.3, 0.15],
        [1046.5, 0.45, 0.4], [783.99, 0.9, 0.15], [1046.5, 1.05, 0.7]
      ], 'triangle', 0.22);
    },
    finish() {
      melody([[392, 0, 0.2], [523.25, 0.2, 0.2], [659.25, 0.4, 0.45]], 'triangle', 0.2);
    },
    isMuted() { return muted; },
    toggle() {
      muted = !muted;
      SafeStorage.set(MUTE_KEY, muted ? '1' : '0');
      if (!muted) this.click();
      return muted;
    }
  };
})();
