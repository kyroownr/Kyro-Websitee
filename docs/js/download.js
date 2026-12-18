/* Reads the version the app is advertising from the worker — the same board the
   app's own update gate checks — and pins each download button to that exact
   release tag instead of `releases/latest` (which follows whatever GitHub calls
   latest and once handed out the previous installer).

   If the worker is unreachable the buttons keep their `latest` links and the
   label shows "latest", so the page still works. */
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
    /* A tag-pinned URL can only serve the build it names, so pressing a button
       always downloads the version this page is advertising. */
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
      /* Desktop and Android ship together; the desktop entry names the version
         for the page as a whole. */
      var entry = versions.desktop || versions.mac || versions.android;
      if (entry && entry.version) paint(entry.version);
    })
    .catch(function () {
      /* Offline or the worker is down: keep the static version and links. */
    });
})();
