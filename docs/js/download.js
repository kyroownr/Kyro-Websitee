/* The download page reads the version it is advertising from the worker, which
   is the same board the app's update gate checks. Typing the number into this
   page by hand is what left it saying 1.2.23 for four releases while the app was
   telling everyone to update.

   It also pins the buttons to the release tag for that version instead of
   `releases/latest`, which follows whatever GitHub currently calls latest: that
   is how a link once handed out the previous installer.

   The page works without this script - the links still point at `latest` and the
   label still shows a version - so a failed fetch costs nothing. */
(function () {
  var REPO = "https://github.com/kyroownr/Kyro-Websitee/releases";
  var WORKER = "https://kyro-auth.kyro-ownr.workers.dev/app/version";

  var label = document.getElementById("appVer");
  var buttons = Array.prototype.slice.call(document.querySelectorAll("[data-asset]"));
  if (!label && !buttons.length) return;

  function paint(version) {
    var clean = String(version || "").replace(/^v/i, "").trim();
    if (!/^\d+(\.\d+){1,3}$/.test(clean)) return;
    if (label) label.textContent = clean;
    /* A tag-pinned URL can only ever serve the build it names, so a member who
       presses the button gets the version this page is advertising. */
    buttons.forEach(function (a) {
      a.href = REPO + "/download/app-v" + clean + "/" + a.getAttribute("data-asset");
    });
  }

  if (!window.fetch) return;
  fetch(WORKER, { headers: { accept: "application/json" } })
    .then(function (res) {
      return res.ok ? res.json() : null;
    })
    .then(function (data) {
      var versions = data && data.versions;
      if (!versions) return;
      /* The desktop channel is the one every Windows, Mac and Android build is
         released alongside, so it carries the number for the page as a whole. */
      var entry = versions.desktop || versions.mac;
      if (entry && entry.version) paint(entry.version);
    })
    .catch(function () {
      /* Offline, or the worker is down: keep the static version and the links. */
    });
})();
