'use strict';
/* modes.js — the four courses of seven stalls, Rush Hour mode and
   the honest totals the title screen advertises. Rush Hour is a
   real mode, not a label: the clock drains half again as fast and
   every stamped lie pays double. Daily Remix reseeds the lies. */

SH.COURSES = ['FIRST SERVING', 'SECOND HELPING', 'THIRD HELPING', 'LAST ORDERS'];

SH.courseForStall = function courseForStall(index) {
  return SH.COURSES[Math.min(3, Math.floor(index / 7))];
};

SH.totalLiesAcrossAllStalls = function totalLiesAcrossAllStalls() {
  var total = 0;
  for (var i = 0; i < SH.STALLS.length; i++) total += SH.diffsForStall(i);
  return total;
};

SH.rushHourDrainMultiplier = function rushHourDrainMultiplier(run) {
  return run && run.rush ? 1.5 : 1;
};

SH.rushHourScoreMultiplier = function rushHourScoreMultiplier(run) {
  return run && run.rush ? 2 : 1;
};

SH.toggleRushHour = function toggleRushHour(game) {
  game.rushMode = !game.rushMode;
  if (game.run) game.run.rush = game.rushMode;
  game.save.rush = game.rushMode;
  SH.storeSave(game.save);
  return game.rushMode;
};
