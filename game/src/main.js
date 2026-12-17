'use strict';
/* main.js — boot, input and the serving loop. Mouse or keyboard stamps
   lies on either twin; the clock, combo, hints and Steam Lens all
   live here, rendering lives in render.js and screens.js. */

SH.startStall = function startStall(game, index, seedText) {
  game.run = SH.newRun(index, seedText || ('stall-' + index + '-house'));
  game.run.rush = !!game.rushMode;
  game.run.leftCanvas = SH.renderPanelCanvas(game.run.stall, game.run.left);
  game.run.rightCanvas = SH.renderPanelCanvas(game.run.stall, game.run.right);
  game.run.startedAt = performance.now();
  game.screen = 'play';
  game.particles = [];
  game.lastTick = performance.now();
  return game.run;
};

SH.say = function say(game, text, now) {
  game.run.message = text;
  game.run.messageUntil = (now || performance.now()) + 2600;
};

SH.finishRun = function finishRun(game, won) {
  var run = game.run;
  run.finished = true;
  run.won = won;
  if (won) run.score += Math.ceil(run.secondsLeft) * 10 + run.hintsLeft * 100;
  game.lastStars = SH.recordResult(game.save, run);
  game.screen = 'verdict';
  if (won) SH.soundBell(); else SH.soundLose();
};

SH.panelClick = function panelClick(game, panel, x, y, now) {
  now = now || performance.now();
  var run = game.run;
  if (game.screen !== 'play' || run.finished) return 'ignored';
  run.lensX = x; run.lensY = y;
  var hit = null, bestDist = 1e9;
  run.diffs.forEach(function (d) {
    if (d.found) return;
    var dx = d.x - x, dy = d.y - y;
    var dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < run.radius && dist < bestDist) { hit = d; bestDist = dist; }
  });
  if (hit) {
    hit.found = true;
    hit.bornAt = now;
    run.found++;
    run.combo++;
    run.bestCombo = Math.max(run.bestCombo, run.combo);
    var gained = (200 + run.combo * 50) * SH.rushHourScoreMultiplier(run);
    run.score += gained;
    SH.spawnSteamBurst(game, hit.x, hit.y);
    SH.soundFound(run.combo);
    SH.say(game, 'SERVED! +' + gained + ' — ' + SH.remaining(run) + ' left', now);
    if (SH.remaining(run) === 0) SH.finishRun(game, true);
    return 'found';
  }
  run.mistakes++;
  run.combo = 0;
  run.secondsLeft = Math.max(0, run.secondsLeft - 5);
  run.shakeUntil = now + 320;
  run.spillAt = { panel: panel, x: x, y: y, at: now };
  SH.soundWrong();
  SH.say(game, 'SPILL! That bit was honest. -5 seconds', now);
  if (run.secondsLeft <= 0) SH.finishRun(game, false);
  return 'wrong';
};

SH.useHint = function useHint(game, now) {
  now = now || performance.now();
  var run = game.run;
  if (game.screen !== 'play' || run.finished) return false;
  if (run.hintsLeft <= 0) { SH.say(game, 'The chef has no hints left', now); return false; }
  if (now < run.hintCooldownUntil) { SH.say(game, 'Chef is still plating…', now); return false; }
  var hidden = run.diffs.filter(function (d) { return !d.found; });
  if (!hidden.length) return false;
  var target = hidden[Math.floor(Math.random() * hidden.length)];
  run.hintsLeft--;
  run.score = Math.max(0, run.score - 150);
  run.hintQuadrant = (target.x < SH.PANEL_W / 2 ? 0 : 1) + (target.y < SH.PANEL_H / 2 ? 0 : 2);
  run.hintUntil = now + 4200;
  run.hintCooldownUntil = now + 9000;
  SH.soundHint();
  SH.say(game, 'Chef glows a quadrant. -150', now);
  return true;
};

SH.doButton = function doButton(game, id) {
  SH.ensureAudio();
  SH.soundClick();
  if (id.indexOf('start:') === 0) {
    SH.startStall(game, parseInt(id.slice(6), 10));
  } else if (id === 'map') {
    game.screen = 'map';
  } else if (id === 'title') {
    game.screen = 'title';
  } else if (id === 'remix') {
    var index = Math.min(game.save.unlocked - 1, SH.STALLS.length - 1);
    SH.startStall(game, index, 'remix-' + SH.todayKey() + '-' + index);
    SH.say(game, 'DAILY REMIX — today’s lies, freshly plated');
  } else if (id === 'rush') {
    var rushOn = SH.toggleRushHour(game);
    SH.say(game, rushOn
      ? 'RUSH HOUR — clock drains faster, lies pay double'
      : 'Rush Hour off — back to a steady service');
  } else if (id === 'hint') {
    SH.useHint(game);
  } else if (id === 'lens') {
    game.run.lensOn = !game.run.lensOn;
    SH.say(game, game.run.lensOn ? 'Steam Lens on — move over either twin' : 'Steam Lens off');
  } else if (id === 'pause') {
    if (game.screen === 'play') game.screen = 'pause';
  } else if (id === 'resume') {
    game.screen = 'play';
    game.lastTick = performance.now();
  } else if (id === 'restart') {
    SH.startStall(game, game.run.stallIndex, game.run.seedText);
  } else if (id === 'help') {
    game.helpReturn = game.screen;
    game.screen = 'help';
  } else if (id === 'close-help') {
    game.screen = game.helpReturn === 'help' ? 'play' : (game.helpReturn || 'play');
    game.lastTick = performance.now();
  } else if (id === 'mute') {
    SH.audio.muted = !SH.audio.muted;
    game.save.muted = SH.audio.muted;
    SH.storeSave(game.save);
  }
  return game.screen;
};

SH.pressKey = function pressKey(game, key) {
  var run = game.run;
  var k = key.toLowerCase();
  if (k === 'h') { SH.useHint(game); return 'hint'; }
  if (k === 'r') { SH.doButton(game, 'rush'); return 'rush'; }
  if (k === 'l') { SH.doButton(game, 'lens'); return 'lens'; }
  if (k === 'm') { SH.doButton(game, 'mute'); return 'mute'; }
  if (k === 'p' || k === 'escape') {
    if (game.screen === 'play') game.screen = 'pause';
    else if (game.screen === 'pause') { game.screen = 'play'; game.lastTick = performance.now(); }
    return 'pause';
  }
  if (game.screen !== 'play') return 'ignored';
  var step = 26;
  if (key === 'ArrowLeft') run.cursorX = SH.clamp(run.cursorX - step, 10, SH.PANEL_W - 10);
  else if (key === 'ArrowRight') run.cursorX = SH.clamp(run.cursorX + step, 10, SH.PANEL_W - 10);
  else if (key === 'ArrowUp') run.cursorY = SH.clamp(run.cursorY - step, 10, SH.PANEL_H - 10);
  else if (key === 'ArrowDown') run.cursorY = SH.clamp(run.cursorY + step, 10, SH.PANEL_H - 10);
  else if (key === 'Tab') run.cursorPanel = 1 - run.cursorPanel;
  else if (key === 'Enter' || key === ' ') {
    return SH.panelClick(game, run.cursorPanel, run.cursorX, run.cursorY);
  } else return 'ignored';
  game.keyboardCursor = true;
  run.lensX = run.cursorX; run.lensY = run.cursorY;
  return 'cursor';
};

function bootSecondHelping() {
  var canvas = document.getElementById('stage');
  var ctx = canvas.getContext('2d');
  var game = {
    save: SH.loadSave(),
    screen: 'title',
    run: null,
    titleRun: null,
    thumbs: {},
    particles: [],
    lastStars: 0,
    lastTick: performance.now(),
    keyboardCursor: false,
    frozen: false,
    rushMode: false,
    helpReturn: 'play'
  };
  game.rushMode = !!game.save.rush;
  SH.audio.muted = !!game.save.muted;
  game.titleRun = SH.newRun(2, 'stall-2-house');
  game.titleRun.leftCanvas = SH.renderPanelCanvas(game.titleRun.stall, game.titleRun.left);
  game.titleRun.rightCanvas = SH.renderPanelCanvas(game.titleRun.stall, game.titleRun.right);
  SH.startStall(game, 0);
  game.screen = 'title';
  window.__game = game;

  function toStage(event) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * 1280 / rect.width,
      y: (event.clientY - rect.top) * 720 / rect.height
    };
  }
  function fitCanvas() {
    var scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    canvas.style.width = Math.floor(1280 * scale) + 'px';
    canvas.style.height = Math.floor(720 * scale) + 'px';
  }
  window.addEventListener('resize', fitCanvas);
  fitCanvas();

  canvas.addEventListener('mousemove', function (event) {
    var pos = toStage(event);
    var run = game.run;
    [SH.LAYOUT.leftX, SH.LAYOUT.rightX].forEach(function (ox) {
      if (pos.x >= ox && pos.x <= ox + SH.PANEL_W &&
          pos.y >= SH.LAYOUT.panelY && pos.y <= SH.LAYOUT.panelY + SH.PANEL_H) {
        run.lensX = pos.x - ox;
        run.lensY = pos.y - SH.LAYOUT.panelY;
        run.cursorX = run.lensX; run.cursorY = run.lensY;
      }
    });
  });
  canvas.addEventListener('click', function (event) {
    SH.ensureAudio();
    var pos = toStage(event);
    for (var i = SH.buttons.length - 1; i >= 0; i--) {
      var b = SH.buttons[i];
      if (pos.x >= b.x && pos.x <= b.x + b.w && pos.y >= b.y && pos.y <= b.y + b.h) {
        SH.doButton(game, b.id);
        return;
      }
    }
    if (game.screen !== 'play') return;
    var origins = [SH.LAYOUT.leftX, SH.LAYOUT.rightX];
    for (var p = 0; p < 2; p++) {
      if (pos.x >= origins[p] && pos.x <= origins[p] + SH.PANEL_W &&
          pos.y >= SH.LAYOUT.panelY && pos.y <= SH.LAYOUT.panelY + SH.PANEL_H) {
        game.keyboardCursor = false;
        SH.panelClick(game, p, pos.x - origins[p], pos.y - SH.LAYOUT.panelY);
        return;
      }
    }
  });
  window.addEventListener('keydown', function (event) {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Tab', ' '].indexOf(event.key) >= 0) {
      event.preventDefault();
    }
    SH.ensureAudio();
    SH.pressKey(game, event.key);
  });

  var params = new URLSearchParams(window.location.search);
  if (params.get('shot')) SH.applyShotState(game, parseInt(params.get('shot'), 10));
  if (params.get('test')) SH.runSelfTest(game);

  function frame(now) {
    if (game.screen === 'play' && !game.frozen && !game.run.finished) {
      var dt = (now - game.lastTick) / 1000;
      game.run.secondsLeft -= dt * SH.rushHourDrainMultiplier(game.run);
      if (game.run.secondsLeft <= 0) {
        game.run.secondsLeft = 0;
        SH.finishRun(game, false);
      }
    }
    game.lastTick = now;
    if (game.screen === 'title') SH.drawTitle(ctx, game, now);
    else if (game.screen === 'map') SH.drawMap(ctx, game, now);
    else if (game.screen === 'help') SH.drawHelp(ctx, game, now);
    else if (game.screen === 'pause') SH.drawPause(ctx, game, now);
    else if (game.screen === 'verdict') SH.drawVerdict(ctx, game, now);
    else SH.drawPlayFrame(ctx, game, now);
    window.requestAnimationFrame(frame);
  }
  window.requestAnimationFrame(frame);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootSecondHelping);
} else {
  bootSecondHelping();
}
