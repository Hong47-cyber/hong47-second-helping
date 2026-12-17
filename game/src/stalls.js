'use strict';
/* stalls.js — twenty-eight twin stalls in four courses of seven,
   and the dense scene builder. Every stall is the same beloved
   street corner dressed differently: awning, sign, lantern string,
   two shelf rows, a menu board, hanging tools, a steaming counter
   and a cluttered floor. 45-70 readable vector elements per panel,
   all placed on fixed slots with seeded jitter so differences can
   hide by design, never by pixel-hunting. Morning, midday, dusk
   and night palettes rotate through the courses. */

SH.PANEL_W = 592;
SH.PANEL_H = 550;

SH.STALLS = [
  { name: 'RAMEN ROW', place: 'Lantern Alley', hero: 'bowl', night: false,
    awning: ['#b3402e', '#f3e3c2'], wall: '#f0dcb4', wood: '#8a5a33', accent: '#b3402e', teal: '#2e6f6a',
    jars: ['MISO', 'SHOYU', 'CHILI', 'SESAME', 'NORI', 'GINGER', 'DASHI'],
    menu: [['SHOYU', '9'], ['MISO', '10'], ['SPICY', '11'], ['EGG +', '2']] },
  { name: 'TACO CARTEL', place: 'Mercado Corner', hero: 'taco', night: false,
    awning: ['#2e7d6b', '#f6e7c8'], wall: '#f2dfba', wood: '#7c4f2a', accent: '#c8542a', teal: '#2e7d6b',
    jars: ['SALSA', 'LIME', 'CORN', 'BEAN', 'CHILE', 'ONION', 'CREMA'],
    menu: [['AL PASTOR', '4'], ['CARNITAS', '4'], ['BAJA FISH', '5'], ['ELOTE', '3']] },
  { name: 'CRUMB & CO', place: 'Bakery Lane', hero: 'bread', night: false,
    awning: ['#a9713a', '#f7ecd2'], wall: '#f4e4c0', wood: '#96683a', accent: '#a13d2d', teal: '#5d7a52',
    jars: ['FLOUR', 'RYE', 'OATS', 'HONEY', 'JAM', 'YEAST', 'COCOA'],
    menu: [['SOURDOUGH', '7'], ['BRIOCHE', '6'], ['RYE LOAF', '6'], ['BUN', '3']] },
  { name: 'TEA HOUSE', place: 'Willow Court', hero: 'teapot', night: false,
    awning: ['#4a6b57', '#efe3c4'], wall: '#e9dfc2', wood: '#6e4f30', accent: '#8c4a2f', teal: '#4a6b57',
    jars: ['JASMINE', 'OOLONG', 'MINT', 'GINGER', 'ROSE', 'MATCHA', 'HONEY'],
    menu: [['JASMINE', '5'], ['OOLONG', '6'], ['MATCHA', '7'], ['CAKE', '4']] },
  { name: 'HARBOUR CATCH', place: 'Fish Market', hero: 'fish', night: false,
    awning: ['#2f5d7c', '#eef0da'], wall: '#e6e2c6', wood: '#77512f', accent: '#c25434', teal: '#2f5d7c',
    jars: ['SALT', 'LEMON', 'HERB', 'PEPPER', 'OIL', 'CAPER', 'DILL'],
    menu: [['GRILLED', '12'], ['CHOWDER', '9'], ['OYSTER', '3'], ['SQUID', '10']] },
  { name: 'ORCHARD STAND', place: 'Sunny Steps', hero: 'fruit', night: false,
    awning: ['#c98a2d', '#f8eed0'], wall: '#f3e2b8', wood: '#8a5a33', accent: '#b3402e', teal: '#5d7a52',
    jars: ['APPLE', 'PEAR', 'PLUM', 'FIG', 'PEACH', 'GRAPE', 'MELON'],
    menu: [['BASKET', '8'], ['JUICE', '4'], ['PIE', '6'], ['JAM JAR', '5']] },
  { name: 'STEAM BASKET', place: 'Dumpling Row', hero: 'steamer', night: true,
    awning: ['#8c3226', '#e8d9b0'], wall: '#4c3a3a', wood: '#6e4526', accent: '#d98a3a', teal: '#3f6b63',
    jars: ['PORK', 'CHIVE', 'SHRIMP', 'MUSH', 'CABBAGE', 'VINEGAR', 'SOY'],
    menu: [['PORK x6', '8'], ['SHRIMP', '10'], ['VEGGIE', '7'], ['SOUP', '5']] },
  { name: 'COPPER CUP', place: 'Coffee Arcade', hero: 'cup', night: false,
    awning: ['#5d4030', '#f0e0c0'], wall: '#ecdcbc', wood: '#7c5230', accent: '#b3402e', teal: '#38655e',
    jars: ['ARABICA', 'ROBUSTA', 'COCOA', 'SUGAR', 'CINNAMON', 'CARDAMOM', 'VANILLA'],
    menu: [['ESPRESSO', '3'], ['FLAT WHITE', '4'], ['MOCHA', '5'], ['CROISSANT', '4']] },
  { name: 'SPICE ROUTE', place: 'Old Bazaar', hero: 'sack', night: false,
    awning: ['#9c3d54', '#f3e0ba'], wall: '#efdcb2', wood: '#7c4f2a', accent: '#c97b2d', teal: '#2e6f6a',
    jars: ['PAPRIKA', 'TURMERIC', 'CUMIN', 'SAFFRON', 'PEPPER', 'ANISE', 'SUMAC'],
    menu: [['BLEND A', '6'], ['BLEND B', '6'], ['SAFFRON', '14'], ['TEA MIX', '5']] },
  { name: 'SCOOP SHOP', place: 'Seaside Walk', hero: 'cone', night: false,
    awning: ['#c96f7a', '#f8ecd4'], wall: '#f2e3c4', wood: '#96683a', accent: '#a13d2d', teal: '#4a7d8c',
    jars: ['VANILLA', 'MANGO', 'MINT', 'BERRY', 'PISTACHIO', 'CARAMEL', 'LEMON'],
    menu: [['SINGLE', '3'], ['DOUBLE', '5'], ['SUNDAE', '7'], ['FLOAT', '6']] },
  { name: 'EMBER & OAK', place: 'Night Market', hero: 'skewer', night: true,
    awning: ['#6e2f24', '#e3cf9e'], wall: '#453231', wood: '#5f3d22', accent: '#e08a3a', teal: '#3f6b63',
    jars: ['RUB', 'GLAZE', 'SALT', 'SMOKE', 'HONEY', 'CHILI', 'GARLIC'],
    menu: [['SKEWER', '5'], ['RIBS', '13'], ['CORN', '4'], ['WINGS', '9']] },
  { name: 'CITRUS PRESS', place: 'Juice Steps', hero: 'glass', night: false,
    awning: ['#d08a2d', '#f8eed0'], wall: '#f3e4ba', wood: '#8a5a33', accent: '#b3402e', teal: '#5d7a52',
    jars: ['ORANGE', 'LIME', 'MANGO', 'PINE', 'MELON', 'KIWI', 'BERRY'],
    menu: [['ORANGE', '4'], ['GREEN', '5'], ['SUNSET', '6'], ['SHOT', '2']] },
  { name: 'NOODLE CART', place: 'Station Gate', hero: 'bowl', night: true,
    awning: ['#33566b', '#e8d9b0'], wall: '#3e3a42', wood: '#6e4526', accent: '#d98a3a', teal: '#33566b',
    jars: ['BROTH', 'CHILI', 'PEANUT', 'LIME', 'HERB', 'EGG', 'FISH SAUCE'],
    menu: [['BOAT NOODLE', '7'], ['DRY', '7'], ['WONTON', '8'], ['EXTRA EGG', '2']] },
  { name: 'CACAO CORNER', place: 'Chocolate Arcade', hero: 'bar', night: false,
    awning: ['#4e3428', '#f0e0c0'], wall: '#ecdcbc', wood: '#6e4f30', accent: '#9c3d54', teal: '#38655e',
    jars: ['70%', '85%', 'NIB', 'COCOA', 'HAZEL', 'ORANGE', 'SEA SALT'],
    menu: [['TRUFFLE', '4'], ['BAR 70%', '6'], ['HOT CACAO', '5'], ['FONDUE', '9']] },
  { name: 'PIZZA FORNO', place: 'Oven Street', hero: 'bread', night: false,
    awning: ['#a63a2a', '#f6e7c8'], wall: '#f2dfba', wood: '#7c4f2a', accent: '#a63a2a', teal: '#4a6b57',
    jars: ['BASIL', 'MOZZ', 'TOMATO', 'OREGANO', 'GARLIC', 'OLIVE', 'CHILI'],
    menu: [['MARGHERITA', '9'], ['DIAVOLA', '11'], ['FUNGHI', '10'], ['SLICE', '4']] },
  { name: 'BURGER BARN', place: 'Depot Yard', hero: 'bread', night: false,
    awning: ['#c25434', '#f8eed0'], wall: '#f3e2b8', wood: '#8a5a33', accent: '#b3402e', teal: '#38618c',
    jars: ['PICKLE', 'ONION', 'CHEDDAR', 'BACON', 'LETTUCE', 'SAUCE', 'SESAME'],
    menu: [['CLASSIC', '8'], ['DOUBLE', '11'], ['SMASH', '9'], ['FRIES', '4']] },
  { name: 'SUSHI SORA', place: 'Harbour Steps', hero: 'fish', night: true,
    awning: ['#2f4858', '#e8d9b0'], wall: '#3c4048', wood: '#5f4630', accent: '#c96f7a', teal: '#3f6b63',
    jars: ['WASABI', 'GINGER', 'SOY', 'RICE', 'NORI', 'TOBIKO', 'YUZU'],
    menu: [['NIGIRI x8', '14'], ['MAKI', '9'], ['SASHIMI', '16'], ['MISO', '4']] },
  { name: 'CURRY CLUB', place: 'Monsoon Lane', hero: 'bowl', night: false,
    awning: ['#c97b2d', '#f3e0ba'], wall: '#efdcb2', wood: '#7c4f2a', accent: '#9c3d54', teal: '#2e6f6a',
    jars: ['TURMERIC', 'CARDAMOM', 'CLOVE', 'FENNEL', 'MUSTARD', 'TAMARIND', 'MINT'],
    menu: [['MADRAS', '10'], ['KORMA', '10'], ['VINDALOO', '12'], ['NAAN', '3']] },
  { name: 'WAFFLE WAGON', place: 'Fairground Gate', hero: 'bread', night: false,
    awning: ['#d08a2d', '#f8ecd4'], wall: '#f4e4c0', wood: '#96683a', accent: '#c25434', teal: '#7a4a7e',
    jars: ['MAPLE', 'BUTTER', 'BERRY', 'CREAM', 'CINNAMON', 'HAZEL', 'HONEY'],
    menu: [['CLASSIC', '6'], ['BERRY STACK', '8'], ['CHOCO', '7'], ['MINI x4', '5']] },
  { name: 'SOUP SOCIETY', place: 'Rainy Arcade', hero: 'bowl', night: false,
    awning: ['#4a7d8c', '#eef0da'], wall: '#e6e2c6', wood: '#77512f', accent: '#c25434', teal: '#4a7d8c',
    jars: ['LEEK', 'CELERY', 'THYME', 'BAY', 'CARROT', 'PEPPER', 'CREAM'],
    menu: [['TOMATO', '6'], ['MUSHROOM', '7'], ['LENTIL', '6'], ['ROLL +', '2']] },
  { name: 'KEBAB KING', place: 'Ember Alley', hero: 'skewer', night: true,
    awning: ['#6e2f24', '#e3cf9e'], wall: '#46322c', wood: '#5f3d22', accent: '#e08a3a', teal: '#3f6b63',
    jars: ['SUMAC', 'HARISSA', 'YOGURT', 'PARSLEY', 'ONION', 'PAPRIKA', 'LEMON'],
    menu: [['LAMB', '10'], ['CHICKEN', '9'], ['MIXED GRILL', '14'], ['WRAP', '8']] },
  { name: 'PANCAKE PAN', place: 'Sunrise Court', hero: 'stack', night: false,
    awning: ['#c96f7a', '#f8ecd4'], wall: '#f2e3c4', wood: '#96683a', accent: '#a13d2d', teal: '#4a7d8c',
    jars: ['MAPLE', 'BLUEBERRY', 'LEMON', 'SUGAR', 'BUTTER', 'JAM', 'CREAM'],
    menu: [['STACK x3', '7'], ['LEMON', '6'], ['BERRY', '8'], ['SHORT', '5']] },
  { name: 'CHEESE WHEEL', place: 'Cellar Steps', hero: 'bar', night: false,
    awning: ['#c98a2d', '#f3e3c2'], wall: '#ecdcbc', wood: '#6e4f30', accent: '#8c4a2f', teal: '#5d7a52',
    jars: ['BRIE', 'GOUDA', 'BLUE', 'COMTE', 'WAX', 'HONEY', 'WALNUT'],
    menu: [['BOARD', '12'], ['TOASTIE', '7'], ['FONDUE', '11'], ['WEDGE', '6']] },
  { name: 'HONEY HIVE', place: 'Orchard Wall', hero: 'teapot', night: false,
    awning: ['#d9a441', '#f8eed0'], wall: '#f3e4ba', wood: '#8a5a33', accent: '#b97a1e', teal: '#5d7a52',
    jars: ['ACACIA', 'ORANGE', 'LAVENDER', 'COMB', 'POLLEN', 'BEESWAX', 'CLOVER'],
    menu: [['JAR 250g', '9'], ['COMB CUT', '11'], ['HONEY TEA', '4'], ['STICK', '2']] },
  { name: 'MUSHROOM CO', place: 'Forest Gate', hero: 'fruit', night: true,
    awning: ['#4a5d3a', '#e3cf9e'], wall: '#3e4038', wood: '#5f4630', accent: '#c97b2d', teal: '#3f6b63',
    jars: ['PORCINI', 'SHIITAKE', 'ENOKI', 'MOREL', 'CHANTREL', 'DRIED', 'THYME'],
    menu: [['RISOTTO', '11'], ['SKEWER', '8'], ['SOUP', '7'], ['TOAST', '6']] },
  { name: 'BERRY BASKET', place: 'Hedgerow Lane', hero: 'fruit', night: false,
    awning: ['#7a4a7e', '#f3e0ba'], wall: '#efdcb2', wood: '#7c4f2a', accent: '#9c3d54', teal: '#4a6b57',
    jars: ['STRAWB', 'RASPBRY', 'BLUEBRY', 'BLACKBRY', 'CURRANT', 'MINT', 'CREAM'],
    menu: [['PUNNET', '6'], ['PIE', '7'], ['SMOOTHIE', '5'], ['JAM', '5']] },
  { name: 'PRETZEL POST', place: 'Station Steps', hero: 'bread', night: false,
    awning: ['#8c5a2b', '#f0e0c0'], wall: '#ecdcbc', wood: '#6e4f30', accent: '#a63a2a', teal: '#38655e',
    jars: ['SALT', 'SESAME', 'POPPY', 'MUSTARD', 'CHEESE', 'HERB', 'SUGAR'],
    menu: [['CLASSIC', '4'], ['CHEESE', '5'], ['SWEET', '4'], ['MINI x6', '6']] },
  { name: 'MIDNIGHT MELT', place: 'Last Train Row', hero: 'taco', night: true,
    awning: ['#33566b', '#e8d9b0'], wall: '#363a44', wood: '#5f4630', accent: '#e08a3a', teal: '#33566b',
    jars: ['CHEDDAR', 'GRUYERE', 'TOMATO', 'PICKLE', 'MUSTARD', 'ONION', 'CHILI'],
    menu: [['MELT', '8'], ['TRIPLE', '10'], ['SOUP DIP', '3'], ['FRIES', '4']] }
];

SH.ITEM_COLORS = ['#b3402e', '#2e6f6a', '#c98a2d', '#7a4a7e', '#4a7d4a', '#c96f7a', '#38618c', '#a9713a'];
/* Difficulty climbs across all 28 stalls: 9 lies up to 14, the
   clock shrinks from 2:50 to 1:29 and the click radius tightens. */
SH.diffsForStall = function diffsForStall(index) {
  return 9 + Math.floor(index / 5);
};
SH.secondsForStall = function secondsForStall(index) { return 170 - index * 3; };
SH.radiusForStall = function radiusForStall(index) { return 36 - index * 0.45; };

/* Build the element list for one panel. Element: {id,kind,x,y,w,h,c,label,flip,n,lines} */
SH.buildSceneElements = function buildSceneElements(stall, rng) {
  var els = [];
  var nextId = 1;
  var shadowKinds = ['pot', 'stack', 'teapot', 'stool', 'crate', 'cat',
    'bucket', 'bowl', 'taco', 'bread', 'fish', 'fruit', 'steamer',
    'cup', 'sack', 'cone', 'skewer', 'glass', 'bar'];
  var patternKinds = ['pot', 'stool', 'crate', 'towel', 'bucket', 'sack'];
  function add(kind, x, y, w, h, extra) {
    var el = { id: nextId++, kind: kind, x: x, y: y, w: w, h: h,
      c: rng.pick(SH.ITEM_COLORS), label: '', flip: false, n: 3, lines: null };
    /* Two disguise surfaces a lie can flip: a cast shadow under
       counter and floor pieces, and a striped pattern on plain
       bodies. Both are seeded per element, so twins match until
       the forge flips one. */
    if (shadowKinds.indexOf(kind) >= 0 && y >= 320) el.shadow = rng.chance(0.55);
    if (patternKinds.indexOf(kind) >= 0) el.pattern = rng.chance(0.4);
    if (extra) for (var k in extra) el[k] = extra[k];
    els.push(el);
    return el;
  }
  function jitter(v, amt) { return v + rng.range(-amt, amt); }

  add('sign', 176, 10, 240, 46, { label: stall.name, c: stall.accent });
  add('bunting', 14, 58, 564, 26, { n: 9, c: stall.accent });
  var i, x;
  for (i = 0; i < 5; i++) {
    add('lantern', 34 + i * 96 + jitter(0, 3), 84, 36, 44,
      { c: i % 2 ? stall.teal : stall.accent, n: rng.int(2, 4) });
  }
  add('clock', 522, 78, 54, 54, { n: rng.int(1, 12) });
  add('poster', 14, 140, 58, 78, { label: 'FRESH', c: stall.teal });

  var shelfKindsA = ['jar', 'jar', 'bottle', 'jar', 'can', 'jar'];
  var shelfKindsB = ['bottle', 'jar', 'can', 'jar', 'bottle', 'jar'];
  for (i = 0; i < 6; i++) {
    x = 86 + i * 62;
    add(shelfKindsA[i], x + jitter(0, 2), 138, 44, 56, { label: stall.jars[i % stall.jars.length] });
    add(shelfKindsB[i], x + jitter(0, 2), 206, 44, 56, { label: stall.jars[(i + 3) % stall.jars.length] });
  }
  add('menu', 462, 140, 118, 128, { lines: stall.menu.map(function (m) { return [m[0], m[1]]; }), c: stall.wood });
  add('plant', 478, 276, 44, 52, { c: '#4a7d4a', n: rng.int(4, 6) });
  add('poster', 528, 282, 52, 66, { label: 'HOT!', c: stall.accent });

  var hangKinds = ['skewer', 'tool', 'skewer', 'tool', 'skewer', 'tool'];
  for (i = 0; i < 6; i++) {
    add(hangKinds[i], 44 + i * 66 + jitter(0, 3), 272, 34, 58, { flip: rng.chance(0.5), n: rng.int(3, 5) });
  }
  add('pot', 52, 330, 92, 66, { c: '#5a5a5e', n: rng.int(2, 4) });
  add('pot', 196, 330, 92, 66, { c: stall.teal, n: rng.int(2, 4) });
  add('pot', 340, 330, 92, 66, { c: '#8c4a2f', n: rng.int(2, 4) });
  add('stack', 152, 352, 40, 44, { n: rng.int(3, 5) });
  add('stack', 296, 352, 40, 44, { n: rng.int(3, 5) });
  add('stack', 440, 352, 40, 44, { n: rng.int(3, 5) });
  for (i = 0; i < 4; i++) {
    add(stall.hero, 66 + i * 118 + jitter(0, 3), 404, 62, 48, { n: rng.int(2, 4), flip: rng.chance(0.5) });
  }
  add('teapot', 492, 398, 56, 50, { flip: rng.chance(0.5) });
  for (i = 0; i < 4; i++) {
    add('tag', 58 + i * 128, 462, 56, 34, { label: String(rng.int(3, 14)) });
  }
  add('towel', 516, 456, 34, 62, { c: stall.teal, n: rng.int(2, 4) });
  for (i = 0; i < 3; i++) add('stool', 84 + i * 150, 504, 54, 40, { c: i % 2 ? stall.teal : stall.accent });
  add('crate', 14, 492, 62, 52, { n: rng.int(3, 5) });
  add('crate', 516, 492, 62, 52, { n: rng.int(3, 5) });
  add('plant', 428, 492, 42, 52, { c: '#4a7d4a', n: rng.int(4, 6) });
  add('cat', 244, 500, 64, 42, { c: '#3a3230', flip: rng.chance(0.5) });
  add('bucket', 356, 500, 40, 44, { c: stall.accent, n: rng.int(2, 4) });
  return els;
};
