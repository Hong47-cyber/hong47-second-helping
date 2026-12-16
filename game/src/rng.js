'use strict';
/* rng.js — seeded randomness so every stall, remix and screenshot is reproducible. */
var SH = window.SH || (window.SH = {});

SH.hashSeed = function hashSeed(text) {
  var h = 2166136261;
  for (var i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

SH.makeRng = function makeRng(seed) {
  var state = (typeof seed === 'string' ? SH.hashSeed(seed) : seed >>> 0) || 1;
  function nextFloat() {
    state = (state + 0x6D2B79F5) >>> 0;
    var t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return {
    float: nextFloat,
    range: function range(lo, hi) { return lo + nextFloat() * (hi - lo); },
    int: function int(lo, hi) { return lo + Math.floor(nextFloat() * (hi - lo + 1)); },
    pick: function pick(list) { return list[Math.floor(nextFloat() * list.length)]; },
    chance: function chance(p) { return nextFloat() < p; },
    shuffle: function shuffle(list) {
      var copy = list.slice();
      for (var i = copy.length - 1; i > 0; i--) {
        var j = Math.floor(nextFloat() * (i + 1));
        var tmp = copy[i]; copy[i] = copy[j]; copy[j] = tmp;
      }
      return copy;
    }
  };
};

SH.clamp = function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); };
SH.lerp = function lerp(a, b, t) { return a + (b - a) * t; };
SH.todayKey = function todayKey() {
  var d = new Date();
  return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
};
