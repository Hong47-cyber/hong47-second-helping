'use strict';
/* differences.js — forging fair lies between the twin panels.
   Nine disguise tricks, spread across quadrants, each one obvious
   once known and invisible at a glance: missing, recoloured, moved,
   added, turned, count-changed, label-changed, shadow-flipped and
   pattern-flipped. The first pass plants one of every trick the
   stall's quota allows, so no two stalls lie the same way. */

SH.DIFF_TYPES = ['missing', 'recoloured', 'moved', 'added', 'turned',
  'count', 'label', 'shadow', 'pattern'];

SH.cloneElements = function cloneElements(elements) {
  return elements.map(function (el) {
    var copy = {};
    for (var k in el) copy[k] = el[k];
    if (el.lines) copy.lines = el.lines.map(function (l) { return [l[0], l[1]]; });
    return copy;
  });
};

SH.quadrantOf = function quadrantOf(el) {
  return (el.x + el.w / 2 < SH.PANEL_W / 2 ? 0 : 1) + (el.y + el.h / 2 < SH.PANEL_H / 2 ? 0 : 2);
};

function typesForElement(el) {
  var types = ['missing', 'recoloured', 'moved'];
  if (['fish', 'teapot', 'cat', 'taco', 'tool', 'skewer', 'cup', 'glass', 'poster'].indexOf(el.kind) >= 0) types.push('turned');
  if (['stack', 'crate', 'bunting', 'lantern', 'plant', 'bucket', 'towel', 'pot'].indexOf(el.kind) >= 0) types.push('count');
  if (el.label || el.lines) types.push('label');
  if (typeof el.shadow === 'boolean') types.push('shadow');
  if (typeof el.pattern === 'boolean') types.push('pattern');
  return types;
}

var ALT_LABELS = { FRESH: 'DAILY', 'HOT!': 'NEW!', MISO: 'SHIRO', SALSA: 'VERDE', FLOUR: 'RYE' };
function mutatedLabel(label, rng) {
  if (/^\d+$/.test(label)) return String(Math.max(1, parseInt(label, 10) + rng.pick([-2, -1, 1, 2, 3])));
  if (ALT_LABELS[label]) return ALT_LABELS[label];
  var pool = ['HOUSE', 'SPECIAL', 'TODAY', 'LOCAL', 'SECRET', 'GOLDEN', 'SMOKY', 'SWEET'];
  var next = rng.pick(pool);
  return next === label ? 'HOUSE' : next;
}

/* Returns {left, right, diffs:[{id,type,x,y,r,found}]} — x,y is the click centre. */
SH.forgeDifferences = function forgeDifferences(baseElements, stall, rng, count) {
  var left = SH.cloneElements(baseElements);
  var right = SH.cloneElements(baseElements);
  var byId = {};
  right.forEach(function (el) { byId[el.id] = el; });

  var candidates = baseElements.filter(function (el) {
    return ['sign', 'bunting'].indexOf(el.kind) < 0;
  });
  var shuffled = rng.shuffle(candidates);
  var wantedTypes = rng.shuffle(SH.DIFF_TYPES.slice());
  var diffs = [];
  var usedIds = {};
  var quadrantCount = [0, 0, 0, 0];

  function farFromOthers(x, y, minDist) {
    var limit = minDist || 78;
    return diffs.every(function (d) {
      var dx = d.x - x, dy = d.y - y;
      return dx * dx + dy * dy > limit * limit;
    });
  }
  function record(el, type, cx, cy) {
    diffs.push({ id: el.id, type: type, x: cx, y: cy, found: false, bornAt: 0 });
    usedIds[el.id] = true;
    quadrantCount[SH.quadrantOf(el)]++;
  }
  function applyLie(el, type) {
    var twin = byId[el.id];
    var cx = el.x + el.w / 2, cy = el.y + el.h / 2;
    if (type === 'missing') {
      right = right.filter(function (e) { return e.id !== el.id; });
    } else if (type === 'recoloured') {
      var pool = SH.ITEM_COLORS.filter(function (c) { return c !== el.c; });
      twin.c = rng.pick(pool);
    } else if (type === 'moved') {
      var dx = rng.pick([-30, -24, 24, 30]);
      var dy = rng.pick([-16, 0, 14]);
      twin.x = SH.clamp(el.x + dx, 4, SH.PANEL_W - el.w - 4);
      twin.y = SH.clamp(el.y + dy, 4, SH.PANEL_H - el.h - 4);
      cx = (cx + twin.x + twin.w / 2) / 2;
      cy = (cy + twin.y + twin.h / 2) / 2;
    } else if (type === 'turned') {
      twin.flip = !el.flip;
    } else if (type === 'count') {
      twin.n = el.n >= 5 ? el.n - 2 : el.n + rng.pick([1, 2]);
    } else if (type === 'label') {
      if (el.lines) {
        var line = rng.int(0, el.lines.length - 1);
        twin.lines[line][1] = String(Math.max(1, parseInt(el.lines[line][1], 10) + rng.pick([-2, 1, 2, 3])));
        cy = el.y + 34 + line * 24;
      } else {
        twin.label = mutatedLabel(el.label, rng);
      }
    } else if (type === 'shadow') {
      twin.shadow = !el.shadow;
    } else if (type === 'pattern') {
      twin.pattern = !el.pattern;
    }
    record(el, type, cx, cy);
  }
  function applyAdded() {
    var spots = [
      { x: 24, y: 300 }, { x: 512, y: 356 }, { x: 160, y: 462 },
      { x: 396, y: 462 }, { x: 24, y: 404 }, { x: 470, y: 84 }
    ];
    var kinds = ['jar', 'bottle', 'cup', stall.hero, 'plant', 'lantern'];
    for (var s = 0; s < spots.length; s++) {
      var spot = spots[(s + rng.int(0, spots.length - 1)) % spots.length];
      if (!farFromOthers(spot.x + 22, spot.y + 26)) continue;
      var extra = { id: 900 + diffs.length, kind: kinds[s % kinds.length],
        x: spot.x, y: spot.y, w: 44, h: 52, c: rng.pick(SH.ITEM_COLORS),
        label: rng.pick(stall.jars), flip: false, n: 3, lines: null };
      right.push(extra);
      record(extra, 'added', spot.x + 22, spot.y + 26);
      return true;
    }
    return false;
  }

  /* First pass: one of every lie type, preferring empty quadrants. */
  wantedTypes.forEach(function (type) {
    if (diffs.length >= count) return;
    if (type === 'added') { applyAdded(); return; }
    var best = null, bestScore = -1;
    shuffled.forEach(function (el) {
      if (usedIds[el.id] || typesForElement(el).indexOf(type) < 0) return;
      if (!farFromOthers(el.x + el.w / 2, el.y + el.h / 2)) return;
      var score = 10 - quadrantCount[SH.quadrantOf(el)] * 4 + rng.float() * 3;
      if (score > bestScore) { bestScore = score; best = el; }
    });
    if (best) applyLie(best, type);
  });
  /* Second pass: fill up to the stall's quota. Late stalls hide
     up to 14 lies, so the spacing floor eases in steps rather
     than leaving the quota short; markers stay distinct. */
  var guard = 0;
  while (diffs.length < count && guard++ < 900) {
    var el2 = rng.pick(shuffled);
    if (usedIds[el2.id]) continue;
    var minDist = guard < 150 ? 74 : (guard < 400 ? 64 : 54);
    if (!farFromOthers(el2.x + el2.w / 2, el2.y + el2.h / 2, minDist)) continue;
    applyLie(el2, rng.pick(typesForElement(el2)));
  }
  return { left: left, right: right, diffs: diffs };
};
