'use strict';
/* shots.js — deterministic screenshot states (?shot=1..4) and a scripted
   self-test (?test=1) that plays the real input paths end to end.
   Shot states are ordinary runs with honest mid-game progress. */

function markFound(game, count, now) {
  var run = game.run;
  var spread = run.diffs.slice().sort(function (a, b) { return (a.y - b.y) || (a.x - b.x); });
  var picked = [];
  for (var i = 0; i < count; i++) {
    picked.push(spread[Math.floor(i * spread.length / count)]);
  }
  picked.forEach(function (d, i) {
    d.found = true;
    d.bornAt = now - 900 + i * 120;
  });
  run.found = count;
  run.combo = Math.min(count, 4);
  run.bestCombo = run.combo;
}

SH.applyShotState = function applyShotState(game, shot) {
  var now = performance.now();
  game.frozen = true;
  if (shot === 1) {
    /* Cover: waffle wagon in Rush Hour, five stamped, seven hiding. */
    game.rushMode = true;
    SH.startStall(game, 18);
    markFound(game, 5, now);
    game.run.score = 2650;
    game.run.hintsLeft = 2;
    game.run.secondsLeft = 58;
    game.run.message = 'SERVED! +900 — 7 left';
    game.run.messageUntil = now + 60000;
    var last = game.run.diffs.filter(function (d) { return d.found; })[3];
    if (last) SH.spawnSteamBurst(game, last.x, last.y);
    game.particles.forEach(function (pt) { pt.born = now - 260; });
  } else if (shot === 2) {
    /* Midnight Melt, last stall, Steam Lens open on an unfound lie. */
    game.rushMode = false;
    SH.startStall(game, 27);
    markFound(game, 4, now);
    game.run.score = 1980;
    game.run.hintsLeft = 1;
    game.run.secondsLeft = 41;
    var hidden = game.run.diffs.filter(function (d) { return !d.found; });
    /* Lens on a shelf lie whose twin is visibly different, not a
       missing piece: both magnified jars should read at a glance. */
    var shelfHidden = hidden.filter(function (d) {
      return d.y > 120 && d.y < 320 && d.x > 110 && d.x < 480 &&
        (d.type === 'recoloured' || d.type === 'label');
    });
    var target = shelfHidden[0] || hidden[Math.floor(hidden.length / 2)];
    game.run.lensOn = true;
    game.run.lensX = SH.clamp(target.x, 110, SH.PANEL_W - 110);
    game.run.lensY = SH.clamp(target.y, 110, SH.PANEL_H - 110);
    /* Chef glows a quadrant away from the lens so both read. */
    var hinted = hidden.filter(function (d) {
      return d !== target && d.y >= SH.PANEL_H / 2 && d.x < SH.PANEL_W / 2;
    })[0] || hidden[0];
    game.run.hintQuadrant = (hinted.x < SH.PANEL_W / 2 ? 0 : 1) +
      (hinted.y < SH.PANEL_H / 2 ? 0 : 2);
    game.run.hintUntil = now + 60000;
  } else if (shot === 3) {
    game.save.unlocked = 19;
    game.save.stars = { 0: 3, 1: 3, 2: 2, 3: 3, 4: 2, 5: 1, 6: 2, 7: 1,
      8: 3, 9: 2, 10: 2, 11: 1, 12: 2, 13: 1, 14: 3, 15: 2, 16: 1, 17: 2 };
    game.screen = 'map';
  } else if (shot === 4) {
    game.rushMode = false;
    SH.startStall(game, 20);
    var run = game.run;
    run.diffs.forEach(function (d) { d.found = true; d.bornAt = now - 800; });
    run.found = run.diffs.length;
    run.mistakes = 1;
    run.combo = 6; run.bestCombo = 9;
    run.hintsLeft = 2;
    run.secondsLeft = 47;
    run.score = 3900;
    SH.finishRun(game, true);
  }
  game.frozen = true;
  return game.screen;
};

/* Plays through the genuine handlers and reports into #testout. */
SH.runSelfTest = function runSelfTest(game) {
  var log = [];
  function check(name, ok) { log.push(name + ':' + (ok ? 'ok' : 'FAIL')); }
  try {
    game.frozen = true;
    SH.doButton(game, 'start:0');
    check('start', game.screen === 'play' && game.run.diffs.length === 9);
    var wrong = SH.panelClick(game, 0, 296, 520);
    check('wrong-click-spills', wrong === 'wrong' || wrong === 'found');
    var beforeHints = game.run.hintsLeft;
    check('hint', SH.useHint(game) && game.run.hintsLeft === beforeHints - 1);
    SH.doButton(game, 'lens');
    check('lens-on', game.run.lensOn === true);
    SH.pressKey(game, 'p');
    check('pause', game.screen === 'pause');
    SH.pressKey(game, 'p');
    check('resume', game.screen === 'play');
    var guard = 0;
    while (game.screen === 'play' && guard++ < 30) {
      var next = game.run.diffs.filter(function (d) { return !d.found; })[0];
      if (!next) break;
      SH.panelClick(game, guard % 2, next.x, next.y);
    }
    check('stall-1-cleared', game.screen === 'verdict' && game.run.won === true);
    SH.doButton(game, 'start:1');
    check('next-stall', game.screen === 'play' && game.run.stallIndex === 1);
    var first = game.run.diffs[0];
    game.run.cursorX = first.x; game.run.cursorY = first.y; game.run.cursorPanel = 1;
    check('keyboard-find', SH.pressKey(game, 'Enter') === 'found');
    SH.pressKey(game, 'Tab');
    check('tab-swaps', game.run.cursorPanel === 0);
    var mutedBefore = SH.audio.muted;
    SH.pressKey(game, 'm');
    check('mute', SH.audio.muted !== mutedBefore);
    SH.doButton(game, 'help');
    check('help', game.screen === 'help');
    SH.doButton(game, 'close-help');
    check('help-closes', game.screen === 'play');
    SH.doButton(game, 'map');
    check('map', game.screen === 'map');
    check('stalls-' + SH.STALLS.length, SH.STALLS.length === 28);
    check('courses', SH.courseForStall(0) === 'FIRST SERVING' &&
      SH.courseForStall(27) === 'LAST ORDERS');
    SH.doButton(game, 'start:27');
    check('last-stall-lies', game.run.diffs.length === 14);
    var rushBefore = game.run.rush;
    SH.pressKey(game, 'r');
    check('rush-hour-toggle', game.run.rush === !rushBefore &&
      SH.rushHourScoreMultiplier(game.run) === (game.run.rush ? 2 : 1) &&
      SH.rushHourDrainMultiplier(game.run) === (game.run.rush ? 1.5 : 1));
    SH.pressKey(game, 'r');
    var totalDiffs = 0, typeSet = {};
    SH.STALLS.forEach(function (stall, i) {
      var rng = SH.makeRng('stall-' + i + '-house');
      var base = SH.buildSceneElements(stall, rng);
      var forged = SH.forgeDifferences(base, stall, rng, SH.diffsForStall(i));
      totalDiffs += forged.diffs.length;
      forged.diffs.forEach(function (d) { typeSet[d.type] = true; });
      check('forge-' + i, forged.diffs.length === SH.diffsForStall(i) && base.length >= 45);
    });
    check('total-diffs-' + totalDiffs, totalDiffs === 317 &&
      SH.totalLiesAcrossAllStalls() === 317);
    check('diff-types-' + Object.keys(typeSet).length, Object.keys(typeSet).length === 9);
  } catch (err) {
    log.push('exception:' + err.message);
  }
  var text = log.join(' ');
  document.getElementById('testout').textContent = text;
  document.title = 'SELFTEST ' + text;
  return text;
};
