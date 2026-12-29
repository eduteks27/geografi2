/* Tiny sound effects with the Web Audio API (no audio files). Muted state remembered per device. */
(function (global) {
  'use strict';
  var ctx = null, muted = false;
  try { muted = localStorage.getItem('dimensi_sfx_muted') === '1'; } catch (e) { /* storage may be blocked */ }
  function ac() {
    if (!ctx) { var C = global.AudioContext || global.webkitAudioContext; if (C) ctx = new C(); }
    return ctx;
  }
  function tone(freq, dur, type, when, vol) {
    var a = ac(); if (!a || muted) return;
    var o = a.createOscillator(), g = a.createGain(), t = a.currentTime + (when || 0);
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.18, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  global.Sfx = {
    ok: function () { tone(660, 0.12, 'triangle'); tone(880, 0.18, 'triangle', 0.1); },
    no: function () { tone(220, 0.25, 'sawtooth', 0, 0.08); },
    coin: function () { tone(988, 0.08, 'square', 0, 0.06); tone(1319, 0.2, 'square', 0.07, 0.06); },
    win: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.25, 'triangle', i * 0.12); }); },
    click: function () { tone(440, 0.05, 'sine', 0, 0.06); },
    isMuted: function () { return muted; },
    setMuted: function (m) { muted = !!m; try { localStorage.setItem('dimensi_sfx_muted', muted ? '1' : '0'); } catch (e) { /* ignore */ } }
  };
})(window);
