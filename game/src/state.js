'use strict';
/* state.js — save data and the run state for one stall order.
   Progress (unlocks, stars, best scores, mute) persists in
   localStorage; a run is a fresh object per stall. */

SH.SAVE_KEY = 'second-helping-twin-stalls-v1';

SH.loadSave = function loadSave() {
  var fallback = { unlocked: 1, stars: {}, best: {}, muted: false, remixBest: 0, rush: false };
  try {
    var raw = window.localStorage.getItem(SH.SAVE_KEY);
    if (!raw) return fallback;
    var parsed = JSON.parse(raw);
    for (var k in fallback) if (parsed[k] === undefined) parsed[k] = fallback[k];
    return parsed;
  } catch (e) { return fallback; }
};
SH.storeSave = function storeSave(save) {
  try { window.localStorage.setItem(SH.SAVE_KEY, JSON.stringify(save)); } catch (e) { /* private mode */ }
};

SH.newRun = function newRun(stallIndex, seedText) {
  var stall = SH.STALLS[stallIndex];
  var rng = SH.makeRng(seedText);
  var base = SH.buildSceneElements(stall, rng);
  var forged = SH.forgeDifferences(base, stall, rng, SH.diffsForStall(stallIndex));
  return {
    stallIndex: stallIndex,
    stall: stall,
    seedText: seedText,
    left: forged.left,
    right: forged.right,
    diffs: forged.diffs,
    leftCanvas: null,
    rightCanvas: null,
    found: 0,
    mistakes: 0,
    score: 0,
    combo: 0,
    bestCombo: 0,
    hintsLeft: 3,
    hintUntil: 0,
    hintQuadrant: -1,
    hintCooldownUntil: 0,
    secondsLeft: SH.secondsForStall(stallIndex),
    secondsTotal: SH.secondsForStall(stallIndex),
    radius: SH.radiusForStall(stallIndex),
    startedAt: 0,
    rush: false,
    finished: false,
    won: false,
    shakeUntil: 0,
    spillAt: null,
    lensOn: false,
    lensX: SH.PANEL_W / 2,
    lensY: SH.PANEL_H / 2,
    cursorX: SH.PANEL_W / 2,
    cursorY: SH.PANEL_H / 2,
    cursorPanel: 0,
    message: '',
    messageUntil: 0
  };
};

SH.remaining = function remaining(run) { return run.diffs.length - run.found; };

SH.starsForRun = function starsForRun(run) {
  if (!run.won) return 0;
  var accuracy = run.found / Math.max(1, run.found + run.mistakes);
  var timeFrac = run.secondsLeft / run.secondsTotal;
  if (accuracy >= 0.85 && timeFrac >= 0.25) return 3;
  if (accuracy >= 0.6) return 2;
  return 1;
};

SH.recordResult = function recordResult(save, run) {
  var stars = SH.starsForRun(run);
  if (run.won) {
    save.unlocked = Math.max(save.unlocked, Math.min(SH.STALLS.length, run.stallIndex + 2));
    if (stars > (save.stars[run.stallIndex] || 0)) save.stars[run.stallIndex] = stars;
    if (run.score > (save.best[run.stallIndex] || 0)) save.best[run.stallIndex] = run.score;
  }
  SH.storeSave(save);
  return stars;
};
