'use strict';
/* render.js — the play frame: order ticket, giant remaining counter,
   twin panels with stamp markers and steam, the Steam Lens, timer
   pressure and the footer buttons. Buttons register their rects here
   so main.js can route clicks. */

SH.LAYOUT = {
  leftX: 16, rightX: 672, panelY: 112,
  get panelW() { return SH.PANEL_W; },
  get panelH() { return SH.PANEL_H; }
};
SH.buttons = [];

SH.registerButton = function registerButton(ctx, id, x, y, w, h, label, style) {
  SH.buttons.push({ id: id, x: x, y: y, w: w, h: h });
  var s = style || {};
  ctx.fillStyle = s.fill || '#8c4a2f';
  SH.rr(ctx, x, y, w, h, 9); ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = SH.INK; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  SH.rr(ctx, x + 3, y + 3, w - 6, h / 2 - 4, 7); ctx.fill();
  SH.labelText(ctx, label, x + w / 2, y + h / 2 + 1, s.size || 17, s.color || '#f7ecd2');
};

SH.drawBackdrop = function drawBackdrop(ctx) {
  ctx.fillStyle = '#2b1a12';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = 'rgba(247,236,210,0.05)';
  for (var i = 0; i < 26; i++) {
    ctx.beginPath();
    ctx.arc((i * 173) % 1280, (i * 97) % 720, 26 + (i % 4) * 12, 0, Math.PI * 2);
    ctx.fill();
  }
};

function formatClock(seconds) {
  var s = Math.max(0, Math.ceil(seconds));
  return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);
}
SH.formatClock = formatClock;

SH.drawHeader = function drawHeader(ctx, game, now) {
  var run = game.run;
  var left = SH.remaining(run);
  /* order ticket */
  ctx.save();
  ctx.translate(224, 52); ctx.rotate(-0.012);
  ctx.fillStyle = '#f7ecd2';
  SH.rr(ctx, -208, -42, 416, 84, 8); ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = SH.INK; ctx.stroke();
  ctx.strokeStyle = 'rgba(58,42,28,0.45)'; ctx.setLineDash([5, 5]); ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(150, -42); ctx.lineTo(150, 42); ctx.stroke(); ctx.setLineDash([]);
  SH.labelText(ctx, 'ORDER #' + ('0' + (run.stallIndex + 1)).slice(-2) + ' · ' + run.stall.name,
    -196, -20, 22, SH.INK, 'left');
  SH.labelText(ctx, run.stall.place + ' · ' + SH.courseForStall(run.stallIndex),
    -196, 8, 15.5, '#7a5a3a', 'left');
  SH.labelText(ctx, run.rush
    ? 'RUSH HOUR x2 — faster clock, double pay'
    : 'one twin is lying — click either stall',
    -196, 29, 13.5, '#a13d2d', 'left');
  SH.labelText(ctx, String(run.diffs.length), 179, -12, 34, '#a13d2d');
  SH.labelText(ctx, 'LIES', 179, 20, 13, SH.INK);
  ctx.restore();

  /* giant remaining counter */
  var pulse = left <= 3 ? 1 + Math.sin(now / 160) * 0.05 : 1;
  ctx.save();
  ctx.translate(640, 50); ctx.scale(pulse, pulse);
  ctx.fillStyle = left === 0 ? '#2e6f6a' : '#a13d2d';
  SH.rr(ctx, -118, -44, 236, 88, 14); ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = '#f7ecd2'; ctx.stroke();
  SH.labelText(ctx, left + ' LEFT', 0, -10, 46, '#f7ecd2');
  SH.labelText(ctx, 'DIFFERENCES TO FIND', 0, 26, 13.5, '#ffd98a');
  ctx.restore();
  /* progress pips */
  var pipW = 20, totalW = run.diffs.length * pipW;
  run.diffs.forEach(function (d, i) {
    var x = 640 - totalW / 2 + i * pipW + pipW / 2;
    ctx.fillStyle = d.found ? '#e8b25a' : 'rgba(247,236,210,0.28)';
    ctx.beginPath(); ctx.arc(x, 103, 7, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = SH.INK; ctx.stroke();
    if (d.found) SH.labelText(ctx, '✓', x, 103.5, 10.5, SH.INK);
  });

  /* timer + score + combo */
  var frac = SH.clamp(run.secondsLeft / run.secondsTotal, 0, 1);
  ctx.fillStyle = '#f7ecd2';
  SH.rr(ctx, 872, 10, 392, 84, 10); ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = SH.INK; ctx.stroke();
  SH.labelText(ctx, 'TIME', 890, 30, 14, '#7a5a3a', 'left');
  SH.labelText(ctx, formatClock(run.secondsLeft), 1066, 32, 34,
    run.secondsLeft <= 30 ? '#a13d2d' : SH.INK, 'right');
  ctx.fillStyle = 'rgba(58,42,28,0.18)';
  SH.rr(ctx, 890, 48, 176, 13, 6); ctx.fill();
  ctx.fillStyle = frac > 0.45 ? '#2e6f6a' : (frac > 0.2 ? '#c98a2d' : '#a13d2d');
  if (frac > 0.01) { SH.rr(ctx, 890, 48, 176 * frac, 13, 6); ctx.fill(); }
  SH.labelText(ctx, 'SCORE ' + run.score, 890, 80, 17, SH.INK, 'left');
  if (run.combo >= 2) {
    SH.labelText(ctx, 'COMBO x' + run.combo, 1246, 80, 19, '#a13d2d', 'right');
  } else {
    SH.labelText(ctx, 'best x' + Math.max(1, run.bestCombo), 1246, 80, 14, '#7a5a3a', 'right');
  }
  SH.labelText(ctx, 'HINTS', 1096, 30, 14, '#7a5a3a', 'left');
  for (var h = 0; h < 3; h++) {
    ctx.fillStyle = h < run.hintsLeft ? '#c98a2d' : 'rgba(58,42,28,0.2)';
    ctx.beginPath(); ctx.arc(1170 + h * 30, 30, 11, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = SH.INK; ctx.stroke();
    if (h < run.hintsLeft) SH.labelText(ctx, '?', 1170 + h * 30, 30.5, 14, '#f7ecd2');
  }
};

SH.drawMarker = function drawMarker(ctx, x, y, now, bornAt) {
  var age = Math.min(1, (now - bornAt) / 260);
  var scale = 1.6 - 0.6 * age;
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale); ctx.rotate(-0.14);
  ctx.strokeStyle = '#a13d2d'; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(247,236,210,0.9)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, 31.5, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#a13d2d';
  SH.rr(ctx, -25, 19, 50, 16, 4); ctx.fill();
  SH.labelText(ctx, 'SERVED', 0, 27.5, 10.5, '#f7ecd2');
  SH.labelText(ctx, '✓', 0, 1, 30, '#a13d2d');
  ctx.restore();
};

SH.drawPanels = function drawPanels(ctx, game, now) {
  var run = game.run;
  var shake = now < run.shakeUntil ? Math.sin(now / 18) * 5 : 0;
  var origins = [SH.LAYOUT.leftX + shake, SH.LAYOUT.rightX - shake];
  var canvases = [run.leftCanvas, run.rightCanvas];
  for (var p = 0; p < 2; p++) {
    var ox = origins[p], oy = SH.LAYOUT.panelY;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    SH.rr(ctx, ox + 5, oy + 7, SH.PANEL_W, SH.PANEL_H, 12); ctx.fill();
    ctx.save();
    SH.rr(ctx, ox, oy, SH.PANEL_W, SH.PANEL_H, 12); ctx.clip();
    ctx.drawImage(canvases[p], ox, oy);
    if (run.hintQuadrant >= 0 && now < run.hintUntil) {
      var qx = (run.hintQuadrant % 2) * SH.PANEL_W / 2;
      var qy = Math.floor(run.hintQuadrant / 2) * SH.PANEL_H / 2;
      ctx.fillStyle = 'rgba(255,205,90,' + (0.20 + Math.sin(now / 130) * 0.09) + ')';
      ctx.fillRect(ox + qx, oy + qy, SH.PANEL_W / 2, SH.PANEL_H / 2);
      ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 3; ctx.setLineDash([10, 7]);
      ctx.strokeRect(ox + qx + 4, oy + qy + 4, SH.PANEL_W / 2 - 8, SH.PANEL_H / 2 - 8);
      ctx.setLineDash([]);
    }
    run.diffs.forEach(function (d) {
      if (d.found) SH.drawMarker(ctx, ox + d.x, oy + d.y, now, d.bornAt);
    });
    /* The hint banner itself is drawn after the Steam Lens, in
       drawHintBanners, so neither markers nor lens cover it. */
    if (run.spillAt && now - run.spillAt.at < 700 && run.spillAt.panel === p) {
      var t = (now - run.spillAt.at) / 700;
      ctx.strokeStyle = 'rgba(163,61,45,' + (1 - t) + ')'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(ox + run.spillAt.x, oy + run.spillAt.y, 14 + t * 30, 0, Math.PI * 2); ctx.stroke();
      SH.labelText(ctx, 'SPILL! -5s', ox + run.spillAt.x, oy + run.spillAt.y - 34 - t * 14, 19, '#a13d2d');
    }
    ctx.restore();
    ctx.lineWidth = 4; ctx.strokeStyle = '#f7ecd2';
    SH.rr(ctx, ox, oy, SH.PANEL_W, SH.PANEL_H, 12); ctx.stroke();
    ctx.fillStyle = p === 0 ? '#2e6f6a' : '#a13d2d';
    var pillW = p === 0 ? 104 : 158;
    SH.rr(ctx, ox + 12, oy + 10, pillW, 30, 8); ctx.fill();
    SH.labelText(ctx, p === 0 ? 'STALL A' : 'STALL B — LIAR?', ox + 12 + pillW / 2, oy + 26, 14.5, '#f7ecd2');
  }
  /* centre ribbon */
  ctx.save();
  ctx.translate(640, 387); ctx.rotate(Math.PI / 2);
  ctx.fillStyle = '#c98a2d';
  SH.rr(ctx, -120, -17, 240, 34, 10); ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = SH.INK; ctx.stroke();
  SH.labelText(ctx, '· TWIN STALLS ·', 0, 1, 17, '#2b1a12');
  ctx.restore();
  SH.drawSteamParticles(ctx, game, now);
  if (run.lensOn) SH.drawSteamLens(ctx, game, now);
  SH.drawHintBanners(ctx, game, now);
  if (game.keyboardCursor) {
    var cx = (run.cursorPanel === 0 ? SH.LAYOUT.leftX : SH.LAYOUT.rightX) + run.cursorX;
    var cy = SH.LAYOUT.panelY + run.cursorY;
    ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, 20, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 28, cy); ctx.lineTo(cx - 10, cy);
    ctx.moveTo(cx + 10, cy); ctx.lineTo(cx + 28, cy);
    ctx.moveTo(cx, cy - 28); ctx.lineTo(cx, cy - 10);
    ctx.moveTo(cx, cy + 10); ctx.lineTo(cx, cy + 28);
    ctx.stroke();
  }
};

SH.drawHintBanners = function drawHintBanners(ctx, game, now) {
  var run = game.run;
  if (run.hintQuadrant < 0 || now >= run.hintUntil) return;
  var qx = (run.hintQuadrant % 2) * SH.PANEL_W / 2;
  var qy = Math.floor(run.hintQuadrant / 2) * SH.PANEL_H / 2;
  var bannerY = SH.LAYOUT.panelY + qy + (qy === 0 ? 50 : 10);
  [SH.LAYOUT.leftX, SH.LAYOUT.rightX].forEach(function (ox) {
    ctx.fillStyle = 'rgba(43,26,18,0.92)';
    SH.rr(ctx, ox + qx + SH.PANEL_W / 4 - 118, bannerY, 236, 32, 9); ctx.fill();
    SH.labelText(ctx, 'CHEF SAYS: LOOK HERE',
      ox + qx + SH.PANEL_W / 4, bannerY + 17, 16.5, '#ffd98a');
  });
};

SH.spawnSteamBurst = function spawnSteamBurst(game, x, y) {
  for (var p = 0; p < 2; p++) {
    var ox = p === 0 ? SH.LAYOUT.leftX : SH.LAYOUT.rightX;
    for (var i = 0; i < 14; i++) {
      game.particles.push({
        x: ox + x + (Math.random() - 0.5) * 36,
        y: SH.LAYOUT.panelY + y + (Math.random() - 0.5) * 20,
        vx: (Math.random() - 0.5) * 0.7,
        vy: -0.9 - Math.random() * 1.3,
        r: 5 + Math.random() * 11,
        born: performance.now(),
        life: 750 + Math.random() * 550,
        star: i % 4 === 0
      });
    }
  }
};

SH.drawSteamParticles = function drawSteamParticles(ctx, game, now) {
  game.particles = game.particles.filter(function (pt) { return now - pt.born < pt.life; });
  game.particles.forEach(function (pt) {
    var t = (now - pt.born) / pt.life;
    var x = pt.x + pt.vx * (now - pt.born) / 16;
    var y = pt.y + pt.vy * (now - pt.born) / 16;
    if (pt.star) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * 2.4);
      ctx.fillStyle = 'rgba(232,178,90,' + (1 - t) + ')';
      ctx.beginPath();
      for (var i = 0; i < 8; i++) {
        var a = i * Math.PI / 4;
        var rad = i % 2 ? 4 : 10;
        ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath(); ctx.fill(); ctx.restore();
    } else {
      ctx.fillStyle = 'rgba(255,250,238,' + (0.55 * (1 - t)) + ')';
      ctx.beginPath(); ctx.arc(x, y, pt.r * (0.6 + t), 0, Math.PI * 2); ctx.fill();
    }
  });
};

/* The twist: one lens, two magnified twins at the same point. */
SH.drawSteamLens = function drawSteamLens(ctx, game, now) {
  var run = game.run;
  var zoom = 2.1, radius = 86, src = radius / zoom;
  var canvases = [run.leftCanvas, run.rightCanvas];
  for (var p = 0; p < 2; p++) {
    var ox = p === 0 ? SH.LAYOUT.leftX : SH.LAYOUT.rightX;
    var cx = ox + run.lensX, cy = SH.LAYOUT.panelY + run.lensY;
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#f7ecd2'; ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    ctx.drawImage(canvases[p],
      run.lensX - src, run.lensY - src, src * 2, src * 2,
      cx - radius, cy - radius, radius * 2, radius * 2);
    run.diffs.forEach(function (d) {
      if (!d.found) return;
      var mx = cx + (d.x - run.lensX) * zoom;
      var my = cy + (d.y - run.lensY) * zoom;
      if (Math.abs(mx - cx) < radius && Math.abs(my - cy) < radius) {
        ctx.strokeStyle = '#a13d2d'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(mx, my, 30, 0, Math.PI * 2); ctx.stroke();
      }
    });
    ctx.restore();
    ctx.strokeStyle = '#c98a2d'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(cx, cy, radius + 3, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = SH.INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, radius + 7, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#8c4a2f'; ctx.lineWidth = 11; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + radius * 0.72, cy + radius * 0.72);
    ctx.lineTo(cx + radius * 0.72 + 34, cy + radius * 0.72 + 34);
    ctx.stroke();
  }
  ctx.fillStyle = '#2b1a12';
  SH.rr(ctx, 512, 640, 256, 34, 9); ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = '#c98a2d'; ctx.stroke();
  SH.labelText(ctx, 'STEAM LENS x2.1 — same spot, both twins', 640, 657.5, 14.5, '#ffd98a');
};

SH.drawFooter = function drawFooter(ctx, game, now) {
  var run = game.run;
  var hintReady = run.hintsLeft > 0 && now >= run.hintCooldownUntil;
  SH.registerButton(ctx, 'hint', 16, 672, 190, 40,
    'CHEF HINT ?  x' + run.hintsLeft + '  [H]',
    { fill: hintReady ? '#2e6f6a' : '#6b5a48', size: 15.5 });
  SH.registerButton(ctx, 'lens', 214, 672, 210, 40,
    run.lensOn ? 'STEAM LENS: ON  [L]' : 'STEAM LENS  [L]',
    { fill: run.lensOn ? '#c98a2d' : '#8c4a2f', size: 15.5, color: run.lensOn ? '#2b1a12' : '#f7ecd2' });
  SH.registerButton(ctx, 'rush', 432, 672, 190, 40,
    run.rush ? 'RUSH HOUR: ON x2' : 'RUSH HOUR x2  [R]',
    { fill: run.rush ? '#a13d2d' : '#8c4a2f', size: 15.5 });
  SH.registerButton(ctx, 'pause', 630, 672, 140, 40, 'PAUSE  [P]', { size: 15.5 });
  SH.registerButton(ctx, 'map', 778, 672, 170, 40, 'STALL MAP (28)', { size: 15.5 });
  SH.registerButton(ctx, 'help', 956, 672, 130, 40, 'HELP', { size: 15.5 });
  SH.registerButton(ctx, 'mute', 1094, 672, 170, 40,
    SH.audio.muted ? 'SOUND: OFF [M]' : 'SOUND: ON [M]', { size: 15 });
  if (run.message && now < run.messageUntil) {
    ctx.fillStyle = 'rgba(43,26,18,0.92)';
    SH.rr(ctx, 390, 618, 500, 40, 10); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#ffd98a'; ctx.stroke();
    SH.labelText(ctx, run.message, 640, 638.5, 18, '#f7ecd2');
  }
};

SH.drawPlayFrame = function drawPlayFrame(ctx, game, now) {
  SH.buttons = [];
  SH.drawBackdrop(ctx);
  SH.drawHeader(ctx, game, now);
  SH.drawPanels(ctx, game, now);
  SH.drawFooter(ctx, game, now);
};
