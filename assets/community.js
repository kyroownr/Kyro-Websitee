/* Kyro community meter.
 *
 * The published page runs under a strict CSP (script-src 'self'), so this lives
 * in its own file instead of inline.
 *
 * MEMBERS is the confirmed member count. Change it when the server grows: the
 * bar then picks the next milestone automatically (1,000 -> 5,000 -> 10,000)
 * and animates to the new share of the way there.
 */
(function () {
  'use strict';

  var MEMBERS = 100;
  var MILESTONES = [1000, 5000, 10000];

  var bar = document.getElementById('memberBar');
  if (!bar) return;

  var goal = MILESTONES.filter(function (m) { return MEMBERS < m; })[0] ||
    MILESTONES[MILESTONES.length - 1];
  var next = MILESTONES[MILESTONES.indexOf(goal) + 1];
  var pct = Math.min(100, (MEMBERS / goal) * 100);

  var count = document.getElementById('memberCount');
  var now = document.getElementById('barNow');
  var pctLabel = document.getElementById('barPct');
  var nextLabel = document.getElementById('barNext');
  var track = bar.parentElement;

  if (count) count.textContent = MEMBERS.toLocaleString();
  if (now) now.textContent = MEMBERS.toLocaleString() + ' / ' + goal.toLocaleString();
  if (pctLabel) pctLabel.textContent = Math.round(pct) + '% of the way';
  if (nextLabel) {
    nextLabel.textContent = next
      ? 'Next milestone \u00b7 ' + next.toLocaleString()
      : 'Top milestone reached';
  }

  track.setAttribute('aria-valuemax', String(goal));
  track.setAttribute('aria-valuenow', String(MEMBERS));
  track.setAttribute('aria-valuetext', MEMBERS + ' of ' + goal + ' members');

  /* Commit the empty start state, then set the target so the CSS transition
     animates the fill. A forced reflow, not requestAnimationFrame: a background
     tab pauses rAF, and the bar must still end up at the right width. */
  void bar.offsetWidth;
  bar.style.width = pct.toFixed(2) + '%';
})();
