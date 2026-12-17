'use strict';
/* art.js — hand-drawn vector stall art on canvas. Warm paper, wood and
   enamel colours; every element is a few honest shapes with an ink
   outline so the twins read clearly when shrunk. No emoji, no neon. */

SH.INK = '#3a2a1c';
SH.PAPER = '#f7ecd2';

SH.rr = function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};
function shape(ctx, fill, draw) {
  ctx.beginPath(); draw();
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = SH.INK; ctx.stroke();
}
function labelText(ctx, text, x, y, size, color, align) {
  ctx.fillStyle = color || SH.INK;
  ctx.font = 'bold ' + size + 'px Georgia, serif';
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}
SH.labelText = labelText;

SH.drawStallBackdrop = function drawStallBackdrop(ctx, stall) {
  ctx.fillStyle = stall.wall;
  ctx.fillRect(0, 0, SH.PANEL_W, SH.PANEL_H);
  /* wall planks */
  ctx.strokeStyle = stall.night ? 'rgba(255,220,170,0.10)' : 'rgba(122,84,44,0.16)';
  ctx.lineWidth = 1;
  for (var px = 44; px < SH.PANEL_W; px += 44) {
    ctx.beginPath(); ctx.moveTo(px, 56); ctx.lineTo(px, 500); ctx.stroke();
  }
  /* awning with scalloped hem */
  var stripeW = SH.PANEL_W / 12;
  for (var i = 0; i < 12; i++) {
    ctx.fillStyle = stall.awning[i % 2];
    ctx.fillRect(i * stripeW, 0, stripeW + 1, 58);
    ctx.beginPath();
    ctx.arc(i * stripeW + stripeW / 2, 58, stripeW / 2, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = 'rgba(58,42,28,0.35)'; ctx.lineWidth = 1.5; ctx.stroke();
  }
  /* shelf boards */
  [196, 264].forEach(function (y) {
    ctx.fillStyle = stall.wood; ctx.fillRect(80, y, 378, 9);
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(80, y + 9, 378, 4);
    ctx.fillStyle = stall.wood;
    ctx.fillRect(92, y + 13, 8, 14); ctx.fillRect(436, y + 13, 8, 14);
  });
  /* counter body + top plank */
  ctx.fillStyle = stall.wood; ctx.fillRect(8, 396, SH.PANEL_W - 16, 104);
  ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 2;
  for (var cx = 80; cx < SH.PANEL_W - 20; cx += 74) {
    ctx.beginPath(); ctx.moveTo(cx, 404); ctx.lineTo(cx, 494); ctx.stroke();
  }
  ctx.fillStyle = '#a9743f'; ctx.fillRect(0, 388, SH.PANEL_W, 14);
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(0, 388, SH.PANEL_W, 4);
  /* floor + rug */
  ctx.fillStyle = stall.night ? '#2e2422' : '#c9a06b';
  ctx.fillRect(0, 500, SH.PANEL_W, 50);
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  for (var fx = 30; fx < SH.PANEL_W; fx += 60) {
    ctx.beginPath(); ctx.moveTo(fx, 500); ctx.lineTo(fx - 12, 550); ctx.stroke();
  }
  ctx.fillStyle = stall.accent; ctx.globalAlpha = 0.75;
  ctx.fillRect(150, 522, 292, 20); ctx.globalAlpha = 1;
  ctx.strokeStyle = SH.PAPER; ctx.setLineDash([8, 6]); ctx.lineWidth = 2;
  ctx.strokeRect(158, 527, 276, 10); ctx.setLineDash([]);
  if (stall.night) {
    var glow = ctx.createRadialGradient(296, 240, 60, 296, 240, 430);
    glow.addColorStop(0, 'rgba(255,190,110,0.20)');
    glow.addColorStop(1, 'rgba(10,6,20,0.34)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, SH.PANEL_W, SH.PANEL_H);
  }
};

var DRAWERS = {
  sign: function (ctx, el) {
    shape(ctx, el.c, function () { SH.rr(ctx, el.x, el.y, el.w, el.h, 8); });
    ctx.strokeStyle = SH.PAPER; ctx.lineWidth = 2; ctx.setLineDash([6, 5]);
    SH.rr(ctx, el.x + 6, el.y + 6, el.w - 12, el.h - 12, 6); ctx.stroke(); ctx.setLineDash([]);
    labelText(ctx, el.label, el.x + el.w / 2, el.y + el.h / 2 + 1, 25, SH.PAPER);
  },
  bunting: function (ctx, el, stall) {
    ctx.strokeStyle = SH.INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(el.x, el.y);
    ctx.quadraticCurveTo(el.x + el.w / 2, el.y + 30, el.x + el.w, el.y); ctx.stroke();
    for (var i = 0; i < el.n; i++) {
      var t = (i + 0.5) / el.n;
      var bx = el.x + el.w * t;
      var by = el.y + 2 * 30 * t * (1 - t) + 2;
      shape(ctx, i % 2 ? stall.teal : el.c, function () {
        ctx.moveTo(bx - 13, by); ctx.lineTo(bx + 13, by); ctx.lineTo(bx, by + 24); ctx.closePath();
      });
    }
  },
  lantern: function (ctx, el) {
    ctx.strokeStyle = SH.INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(el.x + el.w / 2, el.y - 14); ctx.lineTo(el.x + el.w / 2, el.y + 4); ctx.stroke();
    shape(ctx, el.c, function () { ctx.ellipse(el.x + el.w / 2, el.y + el.h / 2, el.w / 2, el.h / 2 - 4, 0, 0, Math.PI * 2); });
    ctx.strokeStyle = 'rgba(58,42,28,0.55)'; ctx.lineWidth = 1.5;
    for (var i = 1; i < el.n; i++) {
      var yy = el.y + 6 + (el.h - 12) * i / el.n;
      ctx.beginPath(); ctx.moveTo(el.x + 3, yy); ctx.lineTo(el.x + el.w - 3, yy); ctx.stroke();
    }
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.ellipse(el.x + el.w / 2, el.y + el.h / 2, 7, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = SH.INK; ctx.fillRect(el.x + el.w / 2 - 6, el.y + el.h - 3, 12, 5);
  },
  clock: function (ctx, el) {
    shape(ctx, SH.PAPER, function () { ctx.arc(el.x + 27, el.y + 27, 26, 0, Math.PI * 2); });
    ctx.fillStyle = SH.INK;
    for (var i = 0; i < 12; i++) {
      var a = i * Math.PI / 6;
      ctx.beginPath(); ctx.arc(el.x + 27 + Math.sin(a) * 20, el.y + 27 - Math.cos(a) * 20, 1.8, 0, Math.PI * 2); ctx.fill();
    }
    var ha = (el.n % 12) * Math.PI / 6;
    ctx.strokeStyle = SH.INK; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(el.x + 27, el.y + 27);
    ctx.lineTo(el.x + 27 + Math.sin(ha) * 13, el.y + 27 - Math.cos(ha) * 13); ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(el.x + 27, el.y + 27);
    ctx.lineTo(el.x + 27 + Math.sin(ha * 3 + 1) * 18, el.y + 27 - Math.cos(ha * 3 + 1) * 18); ctx.stroke();
  },
  poster: function (ctx, el) {
    shape(ctx, SH.PAPER, function () { ctx.rect(el.x, el.y, el.w, el.h); });
    shape(ctx, el.c, function () { ctx.arc(el.x + el.w / 2, el.y + 24, 15, 0, Math.PI * 2); });
    labelText(ctx, el.label, el.x + el.w / 2, el.y + el.h - 16, 13, SH.INK);
    ctx.fillStyle = 'rgba(58,42,28,0.5)';
    ctx.fillRect(el.x + 8, el.y + el.h - 30, el.w - 16, 3);
  },
  jar: function (ctx, el) {
    shape(ctx, 'rgba(240,230,205,0.92)', function () { SH.rr(ctx, el.x + 3, el.y + 10, el.w - 6, el.h - 10, 7); });
    shape(ctx, el.c, function () { SH.rr(ctx, el.x + 7, el.y + 24, el.w - 14, el.h - 28, 5); });
    shape(ctx, '#6e4f30', function () { SH.rr(ctx, el.x + 6, el.y, el.w - 12, 13, 4); });
    shape(ctx, SH.PAPER, function () { ctx.rect(el.x + 6, el.y + 32, el.w - 12, 16); });
    labelText(ctx, el.label, el.x + el.w / 2, el.y + 40, Math.min(9, 42 / el.label.length));
  },
  bottle: function (ctx, el) {
    shape(ctx, el.c, function () {
      ctx.moveTo(el.x + 16, el.y + 2); ctx.lineTo(el.x + 28, el.y + 2);
      ctx.lineTo(el.x + 28, el.y + 18); ctx.quadraticCurveTo(el.x + 38, el.y + 26, el.x + 38, el.y + 38);
      ctx.lineTo(el.x + 38, el.y + el.h - 3); ctx.lineTo(el.x + 6, el.y + el.h - 3);
      ctx.lineTo(el.x + 6, el.y + 38); ctx.quadraticCurveTo(el.x + 6, el.y + 26, el.x + 16, el.y + 18);
      ctx.closePath();
    });
    shape(ctx, SH.PAPER, function () { ctx.rect(el.x + 8, el.y + 34, el.w - 16, 15); });
    labelText(ctx, el.label, el.x + el.w / 2, el.y + 41.5, Math.min(8.5, 36 / el.label.length));
    ctx.fillStyle = '#c9a227'; ctx.fillRect(el.x + 15, el.y - 2, 14, 7);
  },
  can: function (ctx, el) {
    shape(ctx, el.c, function () { SH.rr(ctx, el.x + 5, el.y + 8, el.w - 10, el.h - 12, 5); });
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(el.x + 10, el.y + 12, 6, el.h - 20);
    shape(ctx, SH.PAPER, function () { ctx.rect(el.x + 5, el.y + 26, el.w - 10, 16); });
    labelText(ctx, el.label, el.x + el.w / 2, el.y + 34, Math.min(9.5, 48 / el.label.length));
    ctx.strokeStyle = SH.INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(el.x + el.w / 2, el.y + 8, (el.w - 10) / 2, 5, 0, 0, Math.PI * 2); ctx.stroke();
  },
  menu: function (ctx, el, stall) {
    shape(ctx, '#33413a', function () { SH.rr(ctx, el.x, el.y, el.w, el.h, 6); });
    ctx.strokeStyle = stall.wood; ctx.lineWidth = 6;
    SH.rr(ctx, el.x + 3, el.y + 3, el.w - 6, el.h - 6, 5); ctx.stroke();
    labelText(ctx, 'MENU', el.x + el.w / 2, el.y + 17, 15, '#ffd98a');
    el.lines.forEach(function (line, i) {
      var y = el.y + 42 + i * 23;
      labelText(ctx, line[0], el.x + 12, y, line[0].length > 8 ? 10.5 : 12, '#f3ead2', 'left');
      labelText(ctx, line[1], el.x + el.w - 12, y, 13, '#ffd98a', 'right');
      ctx.strokeStyle = 'rgba(243,234,210,0.4)'; ctx.lineWidth = 1; ctx.setLineDash([2, 4]);
      ctx.beginPath(); ctx.moveTo(el.x + 12, y + 9); ctx.lineTo(el.x + el.w - 12, y + 9); ctx.stroke();
      ctx.setLineDash([]);
    });
  },
  plant: function (ctx, el) {
    shape(ctx, '#a9713a', function () {
      ctx.moveTo(el.x + 8, el.y + el.h - 20); ctx.lineTo(el.x + el.w - 8, el.y + el.h - 20);
      ctx.lineTo(el.x + el.w - 13, el.y + el.h); ctx.lineTo(el.x + 13, el.y + el.h); ctx.closePath();
    });
    for (var i = 0; i < el.n; i++) {
      var a = -Math.PI / 2 + (i - (el.n - 1) / 2) * 0.42;
      var tipX = el.x + el.w / 2 + Math.cos(a) * (el.w * 0.62);
      var tipY = el.y + el.h - 18 + Math.sin(a) * (el.h * 0.72);
      shape(ctx, i % 2 ? '#5d8a4a' : el.c, function () {
        ctx.moveTo(el.x + el.w / 2, el.y + el.h - 18);
        ctx.quadraticCurveTo(el.x + el.w / 2 + Math.cos(a) * 14, el.y + el.h - 34, tipX, tipY);
        ctx.quadraticCurveTo(el.x + el.w / 2 + Math.cos(a + 0.5) * 12, el.y + el.h - 26, el.x + el.w / 2, el.y + el.h - 18);
      });
    }
  },
  skewer: function (ctx, el) {
    ctx.strokeStyle = '#a9743f'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(el.x + el.w / 2, el.y); ctx.lineTo(el.x + el.w / 2, el.y + el.h); ctx.stroke();
    var cols = [el.c, '#c98a2d', '#7a4a3a', '#4a7d4a', '#d98a5a'];
    for (var i = 0; i < el.n; i++) {
      shape(ctx, cols[i % cols.length], function () {
        SH.rr(ctx, el.x + 5, el.y + 8 + i * 11, el.w - 10, 10, 4);
      });
    }
  },
  tool: function (ctx, el) {
    ctx.save();
    if (el.flip) { ctx.translate(el.x + el.w, 0); ctx.scale(-1, 1); ctx.translate(-el.x, 0); }
    ctx.strokeStyle = '#6e4f30'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(el.x + 12, el.y + 4); ctx.lineTo(el.x + 12, el.y + 34); ctx.stroke();
    shape(ctx, '#b9b3a4', function () { ctx.ellipse(el.x + 12, el.y + 46, 11, 13, 0, 0, Math.PI * 2); });
    ctx.fillStyle = el.c;
    ctx.beginPath(); ctx.arc(el.x + 12, el.y + 46, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },
  pot: function (ctx, el) {
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (var s = 0; s < el.n; s++) {
      var sx = el.x + 22 + s * ((el.w - 44) / Math.max(1, el.n - 1 || 1));
      ctx.beginPath();
      ctx.moveTo(sx, el.y + 8);
      ctx.bezierCurveTo(sx - 7, el.y - 4, sx + 7, el.y - 10, sx, el.y - 20);
      ctx.stroke();
    }
    shape(ctx, el.c, function () { SH.rr(ctx, el.x + 4, el.y + 14, el.w - 8, el.h - 16, 9); });
    shape(ctx, '#e8b25a', function () { ctx.ellipse(el.x + el.w / 2, el.y + 16, el.w / 2 - 8, 9, 0, 0, Math.PI * 2); });
    ctx.fillStyle = '#7a4a3a';
    [-24, 0, 24].forEach(function (off) {
      ctx.beginPath(); ctx.arc(el.x + el.w / 2 + off, el.y + 15, 4, 0, Math.PI * 2); ctx.fill();
    });
    ctx.strokeStyle = SH.INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(el.x + 2, el.y + 30, 8, Math.PI / 2, Math.PI * 1.5); ctx.stroke();
    ctx.beginPath(); ctx.arc(el.x + el.w - 2, el.y + 30, 8, -Math.PI / 2, Math.PI / 2); ctx.stroke();
  },
  stack: function (ctx, el) {
    for (var i = 0; i < el.n; i++) {
      var y = el.y + el.h - 8 - i * 9;
      shape(ctx, i % 2 ? SH.PAPER : el.c, function () {
        ctx.ellipse(el.x + el.w / 2, y, el.w / 2 - 2, 7, 0, 0, Math.PI * 2);
      });
    }
  },
  bowl: function (ctx, el) {
    shape(ctx, SH.PAPER, function () { ctx.ellipse(el.x + el.w / 2, el.y + el.h - 4, el.w / 2, 7, 0, 0, Math.PI * 2); });
    shape(ctx, el.c, function () {
      ctx.moveTo(el.x + 4, el.y + 12); ctx.lineTo(el.x + el.w - 4, el.y + 12);
      ctx.quadraticCurveTo(el.x + el.w - 8, el.y + el.h - 6, el.x + el.w / 2, el.y + el.h - 6);
      ctx.quadraticCurveTo(el.x + 8, el.y + el.h - 6, el.x + 4, el.y + 12); ctx.closePath();
    });
    shape(ctx, '#e8b25a', function () { ctx.ellipse(el.x + el.w / 2, el.y + 12, el.w / 2 - 6, 8, 0, 0, Math.PI * 2); });
    ctx.strokeStyle = '#f7ecd2'; ctx.lineWidth = 2.5;
    for (var i = 0; i < el.n; i++) {
      ctx.beginPath();
      ctx.arc(el.x + 16 + i * 12, el.y + 12, 6, Math.PI, Math.PI * 2); ctx.stroke();
    }
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    var dir = el.flip ? -1 : 1;
    ctx.beginPath();
    ctx.moveTo(el.x + el.w / 2 + dir * 8, el.y + 10);
    ctx.lineTo(el.x + el.w / 2 + dir * 30, el.y - 10); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(el.x + el.w / 2 + dir * 14, el.y + 12);
    ctx.lineTo(el.x + el.w / 2 + dir * 34, el.y - 4); ctx.stroke();
  },
  taco: function (ctx, el) {
    ctx.save();
    if (el.flip) { ctx.translate(el.x + el.w, 0); ctx.scale(-1, 1); ctx.translate(-el.x, 0); }
    shape(ctx, '#e8c26a', function () {
      ctx.moveTo(el.x + 4, el.y + el.h - 6);
      ctx.quadraticCurveTo(el.x + el.w / 2, el.y - 16, el.x + el.w - 4, el.y + el.h - 6);
      ctx.closePath();
    });
    var cols = ['#4a7d4a', '#b3402e', el.c, '#f3e3c2'];
    for (var i = 0; i < el.n + 2; i++) {
      ctx.fillStyle = cols[i % cols.length];
      ctx.beginPath();
      ctx.arc(el.x + 12 + i * ((el.w - 24) / (el.n + 1)), el.y + 14 - Math.sin(i) * 3, 6, 0, Math.PI * 2);
      ctx.fill(); ctx.strokeStyle = SH.INK; ctx.lineWidth = 1.5; ctx.stroke();
    }
    ctx.restore();
  },
  bread: function (ctx, el) {
    shape(ctx, '#c98a4a', function () {
      ctx.moveTo(el.x + 4, el.y + el.h - 6);
      ctx.quadraticCurveTo(el.x + 2, el.y + 4, el.x + el.w / 2, el.y + 4);
      ctx.quadraticCurveTo(el.x + el.w - 2, el.y + 4, el.x + el.w - 4, el.y + el.h - 6);
      ctx.closePath();
    });
    ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (var i = 0; i < el.n; i++) {
      var x = el.x + 14 + i * ((el.w - 28) / Math.max(1, el.n - 1));
      ctx.beginPath(); ctx.moveTo(x - 5, el.y + 16); ctx.lineTo(x + 5, el.y + 26); ctx.stroke();
    }
    ctx.fillStyle = el.c; ctx.fillRect(el.x + 4, el.y + el.h - 14, el.w - 8, 7);
  },
  teapot: function (ctx, el) {
    ctx.save();
    if (el.flip) { ctx.translate(el.x + el.w, 0); ctx.scale(-1, 1); ctx.translate(-el.x, 0); }
    shape(ctx, el.c, function () { ctx.ellipse(el.x + el.w / 2, el.y + el.h - 18, el.w / 2 - 8, 19, 0, 0, Math.PI * 2); });
    shape(ctx, el.c, function () {
      ctx.moveTo(el.x + el.w - 16, el.y + el.h - 28);
      ctx.quadraticCurveTo(el.x + el.w + 2, el.y + el.h - 40, el.x + el.w - 2, el.y + el.h - 16);
      ctx.quadraticCurveTo(el.x + el.w - 12, el.y + el.h - 18, el.x + el.w - 16, el.y + el.h - 20);
      ctx.closePath();
    });
    ctx.strokeStyle = SH.INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(el.x + 10, el.y + el.h - 20, 10, Math.PI / 2, Math.PI * 1.6); ctx.stroke();
    shape(ctx, '#6e4f30', function () { ctx.ellipse(el.x + el.w / 2, el.y + el.h - 36, 12, 5, 0, 0, Math.PI * 2); });
    ctx.fillStyle = SH.INK;
    ctx.beginPath(); ctx.arc(el.x + el.w / 2, el.y + el.h - 42, 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },
  fish: function (ctx, el) {
    ctx.save();
    if (el.flip) { ctx.translate(el.x + el.w, 0); ctx.scale(-1, 1); ctx.translate(-el.x, 0); }
    shape(ctx, SH.PAPER, function () { ctx.ellipse(el.x + el.w / 2, el.y + el.h - 6, el.w / 2, 7, 0, 0, Math.PI * 2); });
    shape(ctx, el.c, function () {
      ctx.moveTo(el.x + 6, el.y + 24);
      ctx.quadraticCurveTo(el.x + el.w / 2, el.y + 2, el.x + el.w - 16, el.y + 24);
      ctx.quadraticCurveTo(el.x + el.w / 2, el.y + 44, el.x + 6, el.y + 24);
    });
    shape(ctx, el.c, function () {
      ctx.moveTo(el.x + el.w - 18, el.y + 24);
      ctx.lineTo(el.x + el.w - 2, el.y + 10); ctx.lineTo(el.x + el.w - 2, el.y + 38);
      ctx.closePath();
    });
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(el.x + 18, el.y + 21, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = SH.INK;
    ctx.beginPath(); ctx.arc(el.x + 18, el.y + 21, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(58,42,28,0.6)'; ctx.lineWidth = 2;
    for (var i = 0; i < el.n; i++) {
      ctx.beginPath();
      ctx.arc(el.x + 30 + i * 9, el.y + 24, 8, -1, 1); ctx.stroke();
    }
    ctx.restore();
  },
  fruit: function (ctx, el) {
    shape(ctx, '#a9713a', function () {
      ctx.moveTo(el.x + 2, el.y + 26); ctx.lineTo(el.x + el.w - 2, el.y + 26);
      ctx.lineTo(el.x + el.w - 10, el.y + el.h - 2); ctx.lineTo(el.x + 10, el.y + el.h - 2);
      ctx.closePath();
    });
    var cols = [el.c, '#c98a2d', '#b3402e', '#7a4a7e', '#d98a5a'];
    for (var i = 0; i < el.n + 2; i++) {
      var fx = el.x + 12 + (i % 3) * 18;
      var fy = el.y + 24 - Math.floor(i / 3) * 15;
      shape(ctx, cols[i % cols.length], function () { ctx.arc(fx, fy, 10, 0, Math.PI * 2); });
      ctx.strokeStyle = '#4a7d4a'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(fx, fy - 9); ctx.quadraticCurveTo(fx + 5, fy - 16, fx + 10, fy - 14); ctx.stroke();
    }
  },
  steamer: function (ctx, el) {
    for (var i = 0; i < el.n; i++) {
      var y = el.y + el.h - 14 - i * 13;
      shape(ctx, i % 2 ? '#c9a06b' : '#b98d54', function () { SH.rr(ctx, el.x + 4, y, el.w - 8, 14, 6); });
      ctx.strokeStyle = 'rgba(58,42,28,0.5)'; ctx.lineWidth = 1.5;
      for (var v = 0; v < 4; v++) {
        ctx.beginPath();
        ctx.moveTo(el.x + 12 + v * 12, y + 2); ctx.lineTo(el.x + 12 + v * 12, y + 12); ctx.stroke();
      }
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(el.x + el.w / 2, el.y + el.h - 14 - el.n * 13);
    ctx.bezierCurveTo(el.x + el.w / 2 - 8, el.y + 8, el.x + el.w / 2 + 8, el.y + 4, el.x + el.w / 2, el.y - 6);
    ctx.stroke();
  },
  cup: function (ctx, el) {
    ctx.save();
    if (el.flip) { ctx.translate(el.x + el.w, 0); ctx.scale(-1, 1); ctx.translate(-el.x, 0); }
    shape(ctx, SH.PAPER, function () { ctx.ellipse(el.x + el.w / 2, el.y + el.h - 4, el.w / 2 - 2, 6, 0, 0, Math.PI * 2); });
    shape(ctx, el.c, function () {
      ctx.moveTo(el.x + 12, el.y + 12); ctx.lineTo(el.x + el.w - 18, el.y + 12);
      ctx.lineTo(el.x + el.w - 22, el.y + el.h - 8); ctx.lineTo(el.x + 16, el.y + el.h - 8);
      ctx.closePath();
    });
    shape(ctx, '#5d3a24', function () { ctx.ellipse(el.x + (el.w - 6) / 2, el.y + 12, (el.w - 30) / 2, 5, 0, 0, Math.PI * 2); });
    ctx.strokeStyle = SH.INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(el.x + el.w - 14, el.y + 26, 9, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    ctx.fillStyle = '#f3e3c2';
    ctx.beginPath(); ctx.arc(el.x + el.w / 2 - 4, el.y + 12, 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },
  sack: function (ctx, el) {
    shape(ctx, '#d9bd8a', function () {
      ctx.moveTo(el.x + 10, el.y + 12);
      ctx.quadraticCurveTo(el.x + 2, el.y + el.h - 4, el.x + 12, el.y + el.h - 2);
      ctx.lineTo(el.x + el.w - 12, el.y + el.h - 2);
      ctx.quadraticCurveTo(el.x + el.w - 2, el.y + el.h - 4, el.x + el.w - 10, el.y + 12);
      ctx.closePath();
    });
    shape(ctx, el.c, function () { ctx.ellipse(el.x + el.w / 2, el.y + 13, el.w / 2 - 12, 8, 0, 0, Math.PI * 2); });
    for (var i = 0; i < el.n + 3; i++) {
      ctx.fillStyle = 'rgba(58,42,28,0.55)';
      ctx.beginPath();
      ctx.arc(el.x + 16 + (i * 11) % (el.w - 30), el.y + 10 + (i % 3) * 4, 2, 0, Math.PI * 2); ctx.fill();
    }
  },
  cone: function (ctx, el) {
    shape(ctx, '#d9a45a', function () {
      ctx.moveTo(el.x + 14, el.y + 22); ctx.lineTo(el.x + el.w - 14, el.y + 22);
      ctx.lineTo(el.x + el.w / 2, el.y + el.h); ctx.closePath();
    });
    ctx.strokeStyle = 'rgba(122,84,44,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(el.x + 20, el.y + 30); ctx.lineTo(el.x + el.w - 24, el.y + 34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(el.x + el.w - 20, el.y + 30); ctx.lineTo(el.x + 24, el.y + 34); ctx.stroke();
    for (var i = 0; i < el.n; i++) {
      shape(ctx, i === 0 ? el.c : (i === 1 ? '#f3e3c2' : '#c96f7a'), function () {
        ctx.arc(el.x + el.w / 2, el.y + 20 - i * 13, 15 - i * 2, 0, Math.PI * 2);
      });
    }
    ctx.fillStyle = '#b3402e';
    ctx.beginPath(); ctx.arc(el.x + el.w / 2, el.y + 20 - el.n * 13, 4.5, 0, Math.PI * 2); ctx.fill();
  },
  glass: function (ctx, el) {
    ctx.save();
    if (el.flip) { ctx.translate(el.x + el.w, 0); ctx.scale(-1, 1); ctx.translate(-el.x, 0); }
    shape(ctx, 'rgba(240,230,205,0.85)', function () {
      ctx.moveTo(el.x + 14, el.y + 10); ctx.lineTo(el.x + el.w - 14, el.y + 10);
      ctx.lineTo(el.x + el.w - 18, el.y + el.h - 2); ctx.lineTo(el.x + 18, el.y + el.h - 2);
      ctx.closePath();
    });
    shape(ctx, el.c, function () {
      ctx.moveTo(el.x + 16, el.y + 20); ctx.lineTo(el.x + el.w - 16, el.y + 20);
      ctx.lineTo(el.x + el.w - 19, el.y + el.h - 4); ctx.lineTo(el.x + 19, el.y + el.h - 4);
      ctx.closePath();
    });
    ctx.strokeStyle = '#b3402e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(el.x + el.w / 2 + 4, el.y + 22); ctx.lineTo(el.x + el.w / 2 + 16, el.y - 6); ctx.stroke();
    shape(ctx, '#e8c26a', function () { ctx.arc(el.x + 16, el.y + 12, 8, 0, Math.PI * 2); });
    ctx.restore();
  },
  bar: function (ctx, el) {
    shape(ctx, '#5d3a24', function () { SH.rr(ctx, el.x + 6, el.y + 8, el.w - 12, el.h - 12, 5); });
    ctx.strokeStyle = 'rgba(247,236,210,0.5)'; ctx.lineWidth = 2;
    for (var i = 1; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(el.x + 6 + i * (el.w - 12) / 3, el.y + 10);
      ctx.lineTo(el.x + 6 + i * (el.w - 12) / 3, el.y + el.h - 6); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(el.x + 8, el.y + el.h / 2 + 2);
    ctx.lineTo(el.x + el.w - 8, el.y + el.h / 2 + 2); ctx.stroke();
    shape(ctx, el.c, function () { ctx.rect(el.x + 6, el.y + el.h - 20, el.w - 12, 13); });
    labelText(ctx, 'CACAO', el.x + el.w / 2, el.y + el.h - 13, 9, SH.PAPER);
  },
  tag: function (ctx, el) {
    ctx.save();
    ctx.translate(el.x + el.w / 2, el.y + el.h / 2);
    ctx.rotate(el.flip ? 0.1 : -0.08);
    shape(ctx, SH.PAPER, function () { SH.rr(ctx, -el.w / 2, -el.h / 2, el.w, el.h, 5); });
    ctx.fillStyle = el.c;
    ctx.beginPath(); ctx.arc(-el.w / 2 + 9, 0, 4, 0, Math.PI * 2); ctx.fill();
    labelText(ctx, '$' + el.label, 6, 1, 19, SH.INK);
    ctx.restore();
  },
  towel: function (ctx, el) {
    shape(ctx, el.c, function () { SH.rr(ctx, el.x, el.y, el.w, el.h, 4); });
    ctx.fillStyle = 'rgba(247,236,210,0.85)';
    for (var i = 0; i < el.n; i++) ctx.fillRect(el.x + 4, el.y + 10 + i * 14, el.w - 8, 5);
  },
  stool: function (ctx, el) {
    shape(ctx, el.c, function () { ctx.ellipse(el.x + el.w / 2, el.y + 10, el.w / 2 - 2, 10, 0, 0, Math.PI * 2); });
    ctx.strokeStyle = '#6e4f30'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(el.x + 12, el.y + 16); ctx.lineTo(el.x + 8, el.y + el.h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(el.x + el.w - 12, el.y + 16); ctx.lineTo(el.x + el.w - 8, el.y + el.h); ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(el.x + 10, el.y + 30); ctx.lineTo(el.x + el.w - 10, el.y + 30); ctx.stroke();
  },
  crate: function (ctx, el) {
    shape(ctx, '#a9743f', function () { ctx.rect(el.x, el.y + 12, el.w, el.h - 12); });
    ctx.strokeStyle = 'rgba(58,42,28,0.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(el.x, el.y + 26); ctx.lineTo(el.x + el.w, el.y + 26); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(el.x, el.y + 40); ctx.lineTo(el.x + el.w, el.y + 40); ctx.stroke();
    var cols = [el.c, '#c98a2d', '#4a7d4a', '#b3402e', '#d98a5a'];
    for (var i = 0; i < el.n; i++) {
      shape(ctx, cols[i % cols.length], function () {
        ctx.arc(el.x + 13 + i * ((el.w - 26) / Math.max(1, el.n - 1)), el.y + 12, 10, 0, Math.PI * 2);
      });
    }
  },
  cat: function (ctx, el) {
    ctx.save();
    if (el.flip) { ctx.translate(el.x + el.w, 0); ctx.scale(-1, 1); ctx.translate(-el.x, 0); }
    shape(ctx, el.c, function () { ctx.ellipse(el.x + 30, el.y + 28, 26, 14, 0, 0, Math.PI * 2); });
    shape(ctx, el.c, function () { ctx.arc(el.x + 52, el.y + 20, 13, 0, Math.PI * 2); });
    shape(ctx, el.c, function () {
      ctx.moveTo(el.x + 43, el.y + 12); ctx.lineTo(el.x + 45, el.y + 0); ctx.lineTo(el.x + 52, el.y + 9);
      ctx.closePath();
    });
    shape(ctx, el.c, function () {
      ctx.moveTo(el.x + 54, el.y + 9); ctx.lineTo(el.x + 60, el.y + 0); ctx.lineTo(el.x + 62, el.y + 12);
      ctx.closePath();
    });
    ctx.strokeStyle = el.c; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(el.x + 8, el.y + 30);
    ctx.quadraticCurveTo(el.x - 4, el.y + 16, el.x + 4, el.y + 4); ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.arc(el.x + 48, el.y + 19, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(el.x + 57, el.y + 19, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },
  bucket: function (ctx, el) {
    shape(ctx, el.c, function () {
      ctx.moveTo(el.x + 4, el.y + 14); ctx.lineTo(el.x + el.w - 4, el.y + 14);
      ctx.lineTo(el.x + el.w - 9, el.y + el.h); ctx.lineTo(el.x + 9, el.y + el.h);
      ctx.closePath();
    });
    ctx.strokeStyle = SH.INK; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(el.x + el.w / 2, el.y + 14, el.w / 2 - 4, Math.PI, Math.PI * 2); ctx.stroke();
    for (var i = 0; i < el.n; i++) {
      ctx.fillStyle = 'rgba(247,236,210,0.8)';
      ctx.fillRect(el.x + 9, el.y + 22 + i * 9, el.w - 18, 4);
    }
  }
};

SH.drawElement = function drawElement(ctx, el, stall) {
  var drawer = DRAWERS[el.kind];
  if (!drawer) return;
  /* Cast shadow: one of the nine disguise tricks flips this. */
  if (el.shadow) {
    ctx.fillStyle = 'rgba(43,26,18,0.30)';
    ctx.beginPath();
    ctx.ellipse(el.x + el.w / 2 + 5, el.y + el.h - 2,
      el.w * 0.52, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  drawer(ctx, el, stall);
  /* Striped pattern: another trick flips this on plain bodies. */
  if (el.pattern) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(el.x + 3, el.y + 3, el.w - 6, el.h - 6);
    ctx.clip();
    ctx.strokeStyle = 'rgba(247,236,210,0.45)';
    ctx.lineWidth = 5;
    for (var sx = el.x - el.h; sx < el.x + el.w; sx += 16) {
      ctx.beginPath();
      ctx.moveTo(sx, el.y + el.h);
      ctx.lineTo(sx + el.h, el.y);
      ctx.stroke();
    }
    ctx.restore();
  }
};

SH.renderPanelCanvas = function renderPanelCanvas(stall, elements) {
  var canvas = document.createElement('canvas');
  canvas.width = SH.PANEL_W; canvas.height = SH.PANEL_H;
  var ctx = canvas.getContext('2d');
  SH.drawStallBackdrop(ctx, stall);
  elements.forEach(function (el) { SH.drawElement(ctx, el, stall); });
  return canvas;
};
