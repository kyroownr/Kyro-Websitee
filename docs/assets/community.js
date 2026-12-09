/* Kyro community meter.
 *
 * The published page runs under a strict CSP (script-src 'self'), so this lives
 * in its own file instead of inline.
 *
 * The count comes from the Discord invite API, which reports the guild's
 * approximate member count without a token (the invite is public). If that call
 * fails — offline, rate limited, invite revoked — the page keeps the fallback
 * number instead of showing an error.
 */
(function () {
  'use strict';

  var INVITE_CODE = 'N3KJBSWrkR';
  var INVITE_URL = 'https://discord.com/api/v9/invites/' + INVITE_CODE + '?with_counts=true';
  var FALLBACK_MEMBERS = 132;
  var MILESTONES = [1000, 5000, 10000];

  var bar = document.getElementById('memberBar');
  if (!bar) return;

  var countEl = document.getElementById('memberCount');
  var currentEl = document.getElementById('barNow');
  var goalEl = document.getElementById('barGoal');
  var track = bar.parentElement;

  function paint(members) {
    var goal = MILESTONES.filter(function (m) { return members < m; })[0] ||
      MILESTONES[MILESTONES.length - 1];
    var pct = Math.min(100, (members / goal) * 100);

    if (countEl) countEl.textContent = members.toLocaleString();
    if (currentEl) currentEl.textContent = members.toLocaleString();
    if (goalEl) goalEl.textContent = goal.toLocaleString();

    track.setAttribute('aria-valuemax', String(goal));
    track.setAttribute('aria-valuenow', String(members));
    track.setAttribute('aria-valuetext', members + ' of ' + goal + ' members');

    /* Commit the current width, then set the target so the CSS transition
       animates the fill. A forced reflow, not requestAnimationFrame: a
       background tab pauses rAF and the bar must still end up correct. */
    void bar.offsetWidth;
    bar.style.width = pct.toFixed(2) + '%';
  }

  paint(FALLBACK_MEMBERS);

  if (!window.fetch) return;

  fetch(INVITE_URL, { headers: { Accept: 'application/json' }, credentials: 'omit' })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then(function (data) {
      var members = Number(data && data.approximate_member_count);
      if (!isFinite(members) || members <= 0) throw new Error('no member count');
      paint(members);
    })
    .catch(function () {
      /* Keep the fallback count; the page still works without Discord. */
    });
})();
