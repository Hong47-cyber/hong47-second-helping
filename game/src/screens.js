'use strict';
/* screens.js — title, the fourteen-stall menu map, help, pause and the
   served verdict. Every screen keeps the twin-stall art in frame. */

function drawStar(ctx, x, y, r, filled) {
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath();
  for (var i = 0; i < 10; i++) {
    var a = -Math.PI / 2 + i * Math.PI / 5;
    var rad = i % 2 ? r * 0.45 : r;
    ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fillStyle = filled ? '#e8b25a' : 'rgba(247,236,210,0.22)';
  ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = SH.INK; ctx.stroke();
  ctx.restore();
}
SH.drawStar = drawStar;

SH.drawTitle = function drawTitle(ctx, game, now) {
  SH.buttons = [];
  SH.drawBackdrop(ctx);
  var preview = game.titleRun;
  /* twin preview panels behind the masthead */
  [0, 1].forEach(function (p) {
    var x = p === 0 ? 36 : 692;
    ctx.save();
    SH.rr(ctx, x, 168, 552, 512, 14); ctx.clip();
    ctx.drawImage(p === 0 ? preview.leftCanvas : preview.rightCanvas, x, 168, 552, 512);
    ctx.restore();
    ctx.lineWidth = 4; ctx.strokeStyle = '#f7ecd2';
    SH.rr(ctx, x, 168, 552, 512, 14); ctx.stroke();
  });
  preview.diffs.slice(0, 3).forEach(function (d) {
    SH.drawMarker(ctx, 36 + d.x * 552 / SH.PANEL_W, 168 + d.y * 512 / SH.PANEL_H, now, now - 400);
    SH.drawMarker(ctx, 692 + d.x * 552 / SH.PANEL_W, 168 + d.y * 512 / SH.PANEL_H, now, now - 400);
  });
  ctx.fillStyle = '#f7ecd2';
  SH.rr(ctx, 240, 18, 800, 132, 16); ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = SH.INK; ctx.stroke();
  ctx.strokeStyle = '#a13d2d'; ctx.setLineDash([8, 6]); ctx.lineWidth = 2;
  SH.rr(ctx, 252, 30, 776, 108, 12); ctx.stroke(); ctx.setLineDash([]);
  SH.labelText(ctx, 'SECOND HELPING', 640, 60, 56, '#a13d2d');
  SH.labelText(ctx, 'TWIN STALLS — the same stall twice, one order is lying', 640, 102, 20, SH.INK);
  SH.labelText(ctx, '14 stalls · 139 lies · chef hints · steam lens · daily remix', 640, 126, 15.5, '#7a5a3a');

  var totalStars = Object.keys(game.save.stars).reduce(function (sum, k) {
    return sum + game.save.stars[k];
  }, 0);
  ctx.fillStyle = 'rgba(43,26,18,0.92)';
  SH.rr(ctx, 386, 560, 508, 148, 14); ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#c98a2d'; ctx.stroke();
  var nextStall = Math.min(game.save.unlocked - 1, SH.STALLS.length - 1);
  SH.registerButton(ctx, 'start:' + nextStall, 416, 578, 448, 46,
    (game.save.unlocked > 1 ? 'CONTINUE — ORDER #' : 'START — ORDER #') +
      ('0' + (nextStall + 1)).slice(-2) + ' ' + SH.STALLS[nextStall].name,
    { fill: '#a13d2d', size: 19 });
  SH.registerButton(ctx, 'map', 416, 634, 214, 42, 'STALL MAP (14)', { size: 16 });
  SH.registerButton(ctx, 'remix', 650, 634, 214, 42, 'DAILY REMIX', { fill: '#2e6f6a', size: 16 });
  SH.labelText(ctx, 'stars ' + totalStars + '/42 · unlocked ' + game.save.unlocked + '/14 stalls',
    640, 696, 14.5, '#ffd98a');
};

SH.stallThumb = function stallThumb(game, index) {
  if (!game.thumbs[index]) {
    var stall = SH.STALLS[index];
    var rng = SH.makeRng('thumb-' + index);
    game.thumbs[index] = SH.renderPanelCanvas(stall, SH.buildSceneElements(stall, rng));
  }
  return game.thumbs[index];
};

SH.drawMap = function drawMap(ctx, game, now) {
  SH.buttons = [];
  SH.drawBackdrop(ctx);
  SH.labelText(ctx, 'THE STALL MAP', 640, 44, 40, '#f7ecd2');
  SH.labelText(ctx, 'fourteen stalls, each twin lying a little harder — pick an open order',
    640, 78, 17, '#ffd98a');
  var cols = 7, cardW = 168, cardH = 252, gapX = 12, gapY = 16;
  var startX = (1280 - (cols * cardW + (cols - 1) * gapX)) / 2;
  SH.STALLS.forEach(function (stall, i) {
    var col = i % cols, row = Math.floor(i / cols);
    var x = startX + col * (cardW + gapX);
    var y = 100 + row * (cardH + gapY);
    var unlocked = i < game.save.unlocked;
    ctx.fillStyle = '#f7ecd2';
    SH.rr(ctx, x, y, cardW, cardH, 12); ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = SH.INK; ctx.stroke();
    ctx.save();
    SH.rr(ctx, x + 7, y + 7, cardW - 14, 142, 9); ctx.clip();
    ctx.drawImage(SH.stallThumb(game, i), x + 7, y + 7, cardW - 14, 142);
    if (!unlocked) {
      ctx.fillStyle = 'rgba(43,26,18,0.62)';
      ctx.fillRect(x + 7, y + 7, cardW - 14, 142);
    }
    ctx.restore();
    if (!unlocked) {
      SH.labelText(ctx, 'LOCKED', x + cardW / 2, y + 70, 20, '#f7ecd2');
      SH.labelText(ctx, 'serve #' + ('0' + i).slice(-2) + ' first', x + cardW / 2, y + 96, 13.5, '#ffd98a');
    }
    SH.labelText(ctx, '#' + ('0' + (i + 1)).slice(-2) + ' ' + stall.name, x + cardW / 2, y + 166,
      stall.name.length > 11 ? 13.5 : 16.5, SH.INK);
    SH.labelText(ctx, stall.place, x + cardW / 2, y + 186, 13, '#7a5a3a');
    SH.labelText(ctx, SH.diffsForStall(i) + ' lies · ' + SH.formatClock(SH.secondsForStall(i)),
      x + cardW / 2, y + 206, 13.5, '#a13d2d');
    for (var s = 0; s < 3; s++) {
      drawStar(ctx, x + cardW / 2 - 26 + s * 26, y + 228, 11, s < (game.save.stars[i] || 0));
    }
    if (unlocked) SH.buttons.push({ id: 'start:' + i, x: x, y: y, w: cardW, h: cardH });
  });
  SH.registerButton(ctx, 'title', 16, 664, 170, 42, '← TITLE', { size: 16 });
  SH.registerButton(ctx, 'remix', 1094, 664, 170, 42, 'DAILY REMIX', { fill: '#2e6f6a', size: 16 });
  SH.labelText(ctx, 'daily remix reseeds today’s lies on your furthest stall', 640, 686, 15, 'rgba(247,236,210,0.8)');
};

SH.drawHelp = function drawHelp(ctx, game, now) {
  SH.drawPlayFrame(ctx, game, now);
  ctx.fillStyle = 'rgba(30,18,12,0.78)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#f7ecd2';
  SH.rr(ctx, 290, 96, 700, 528, 16); ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = SH.INK; ctx.stroke();
  SH.labelText(ctx, 'HOW TO SERVE', 640, 142, 36, '#a13d2d');
  var lines = [
    ['Two stalls, one liar.', 'The twins differ in the number on the order ticket.'],
    ['Click either panel.', 'A found lie is stamped SERVED on both twins at once.'],
    ['Watch the red counter.', 'It always says how many differences are LEFT.'],
    ['Wrong click = spill.', 'Minus 5 seconds and your combo breaks.'],
    ['Chef hint [H], 3 per order.', 'The chef glows the quadrant hiding a lie. Costs 150.'],
    ['Steam Lens [L].', 'Magnifies the same spot on BOTH twins. Move the mouse.'],
    ['Keyboard works.', 'Arrows move the ring, Tab swaps stall, Enter stamps.'],
    ['Beat the clock.', 'Later stalls hide more lies in less time.']
  ];
  lines.forEach(function (line, i) {
    var y = 196 + i * 46;
    SH.labelText(ctx, line[0], 340, y, 19, SH.INK, 'left');
    SH.labelText(ctx, line[1], 340, y + 21, 15.5, '#7a5a3a', 'left');
  });
  SH.registerButton(ctx, 'close-help', 515, 556, 250, 46, 'BACK TO THE STALL', { fill: '#a13d2d', size: 17 });
};

SH.drawPause = function drawPause(ctx, game, now) {
  SH.drawPlayFrame(ctx, game, now);
  ctx.fillStyle = 'rgba(30,18,12,0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#f7ecd2';
  SH.rr(ctx, 440, 196, 400, 328, 16); ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = SH.INK; ctx.stroke();
  SH.labelText(ctx, 'PAUSED', 640, 252, 42, '#a13d2d');
  SH.labelText(ctx, SH.remaining(game.run) + ' differences still hiding', 640, 296, 18, SH.INK);
  SH.labelText(ctx, 'the steam waits for nobody… except now', 640, 324, 15, '#7a5a3a');
  SH.registerButton(ctx, 'resume', 520, 352, 240, 46, 'RESUME  [P]', { fill: '#2e6f6a', size: 18 });
  SH.registerButton(ctx, 'restart', 520, 410, 240, 42, 'RESTART ORDER', { size: 16 });
  SH.registerButton(ctx, 'map', 520, 462, 240, 42, 'STALL MAP', { size: 16 });
};

SH.drawVerdict = function drawVerdict(ctx, game, now) {
  SH.drawPlayFrame(ctx, game, now);
  var run = game.run;
  ctx.fillStyle = 'rgba(30,18,12,0.62)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#f7ecd2';
  SH.rr(ctx, 365, 108, 550, 504, 18); ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = SH.INK; ctx.stroke();
  ctx.strokeStyle = '#a13d2d'; ctx.setLineDash([8, 6]); ctx.lineWidth = 2;
  SH.rr(ctx, 379, 122, 522, 476, 14); ctx.stroke(); ctx.setLineDash([]);
  SH.labelText(ctx, run.won ? 'ORDER SERVED!' : 'ORDER EXPIRED', 640, 168, 42,
    run.won ? '#2e6f6a' : '#a13d2d');
  SH.labelText(ctx, '#' + ('0' + (run.stallIndex + 1)).slice(-2) + ' ' + run.stall.name + ' · ' + run.stall.place,
    640, 204, 18, SH.INK);
  for (var s = 0; s < 3; s++) {
    var pop = 1 + Math.max(0, Math.sin(now / 300 + s)) * 0.06;
    drawStar(ctx, 570 + s * 70, 258, 30 * pop, s < game.lastStars);
  }
  var accuracy = Math.round(100 * run.found / Math.max(1, run.found + run.mistakes));
  var rows = [
    ['Lies stamped', run.found + ' / ' + run.diffs.length],
    ['Accuracy', accuracy + '%  (' + run.mistakes + ' spills)'],
    ['Time left', SH.formatClock(run.secondsLeft)],
    ['Best combo', 'x' + Math.max(1, run.bestCombo)],
    ['Score', String(run.score)]
  ];
  rows.forEach(function (row, i) {
    var y = 312 + i * 34;
    SH.labelText(ctx, row[0], 440, y, 18, '#7a5a3a', 'left');
    SH.labelText(ctx, row[1], 840, y, 20, SH.INK, 'right');
    ctx.strokeStyle = 'rgba(58,42,28,0.25)'; ctx.setLineDash([3, 5]); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(440, y + 15); ctx.lineTo(840, y + 15); ctx.stroke(); ctx.setLineDash([]);
  });
  if (!run.won) {
    SH.labelText(ctx, SH.remaining(run) + ' lies got away — the twin keeps its secrets… this time.',
      640, 492, 15.5, '#a13d2d');
  }
  var hasNext = run.stallIndex + 1 < SH.STALLS.length;
  if (run.won && hasNext) {
    SH.registerButton(ctx, 'start:' + (run.stallIndex + 1), 430, 508, 420, 48,
      'NEXT STALL → ' + SH.STALLS[run.stallIndex + 1].name, { fill: '#a13d2d', size: 19 });
  } else {
    SH.registerButton(ctx, 'restart', 430, 508, 420, 48,
      run.won ? 'SERVE IT AGAIN' : 'TRY THE ORDER AGAIN', { fill: '#a13d2d', size: 19 });
  }
  SH.registerButton(ctx, 'map', 430, 564, 200, 40, 'STALL MAP', { size: 16 });
  SH.registerButton(ctx, 'title', 650, 564, 200, 40, 'TITLE', { size: 16 });
};
