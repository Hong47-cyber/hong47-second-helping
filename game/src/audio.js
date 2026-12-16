'use strict';
/* audio.js — tiny WebAudio kitchen synth: stamp thumps, steam hisses,
   spill splashes and a serving-bell arpeggio. No audio files. */

SH.audio = { ctx: null, muted: false };

SH.ensureAudio = function ensureAudio() {
  if (!SH.audio.ctx && window.AudioContext) {
    try { SH.audio.ctx = new window.AudioContext(); } catch (e) { SH.audio.ctx = null; }
  }
  if (SH.audio.ctx && SH.audio.ctx.state === 'suspended') SH.audio.ctx.resume();
  return SH.audio.ctx;
};

function tone(freq, dur, type, gain, slideTo, delay) {
  var ctx = SH.audio.ctx;
  if (!ctx || SH.audio.muted) return;
  var t0 = ctx.currentTime + (delay || 0);
  var osc = ctx.createOscillator();
  var amp = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain || 0.12, t0);
  amp.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(amp); amp.connect(ctx.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}
function hiss(dur, gain, delay) {
  var ctx = SH.audio.ctx;
  if (!ctx || SH.audio.muted) return;
  var t0 = ctx.currentTime + (delay || 0);
  var len = Math.floor(ctx.sampleRate * dur);
  var buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  var data = buffer.getChannelData(0);
  for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  var src = ctx.createBufferSource(); src.buffer = buffer;
  var filter = ctx.createBiquadFilter(); filter.type = 'highpass'; filter.frequency.value = 2400;
  var amp = ctx.createGain(); amp.gain.value = gain;
  src.connect(filter); filter.connect(amp); amp.connect(ctx.destination);
  src.start(t0);
}

SH.soundFound = function soundFound(combo) {
  tone(180, 0.12, 'triangle', 0.22, 90);
  hiss(0.28, 0.10);
  tone(660 + combo * 60, 0.16, 'sine', 0.14, null, 0.05);
  tone(990 + combo * 60, 0.22, 'sine', 0.10, null, 0.13);
};
SH.soundWrong = function soundWrong() {
  tone(220, 0.25, 'sawtooth', 0.07, 110);
  hiss(0.18, 0.06);
};
SH.soundHint = function soundHint() { tone(880, 0.3, 'sine', 0.10, 1320); };
SH.soundClick = function soundClick() { tone(520, 0.06, 'triangle', 0.08); };
SH.soundBell = function soundBell() {
  [784, 988, 1175, 1568].forEach(function (f, i) { tone(f, 0.5, 'sine', 0.12, null, i * 0.13); });
  hiss(0.5, 0.05, 0.1);
};
SH.soundLose = function soundLose() {
  [392, 330, 262].forEach(function (f, i) { tone(f, 0.4, 'triangle', 0.12, null, i * 0.18); });
};
