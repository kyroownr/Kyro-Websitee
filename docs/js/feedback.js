/* The public feedback form on kyro.new.tg/#feedback. Posts to the worker's
   /feedback/public route, which stores the row and sends the embed to the
   #feedback Discord channel. */
(function () {
  var WORKER = "https://kyro-auth.kyro-ownr.workers.dev/feedback/public";
  var form = document.getElementById("feedbackForm");
  if (!form) return;

  var nameEl = document.getElementById("fbName");
  var textEl = document.getElementById("fbText");
  var improveEl = document.getElementById("fbImprove");
  var statusEl = document.getElementById("fbStatus");
  var btn = document.getElementById("fbSubmit");
  var star5 = document.getElementById("fbStar5");

  function setStatus(text, kind) {
    statusEl.textContent = text;
    statusEl.className = "note" + (kind ? " " + kind : "");
  }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var feedback = (textEl.value || "").trim();
    if (feedback.length < 5) {
      setStatus("Please write at least 5 characters.", "bad");
      textEl.focus();
      return;
    }

    var checked = form.querySelector('input[name="rating"]:checked');
    var payload = {
      name: (nameEl.value || "").trim(),
      rating: checked ? Number(checked.value) : 5,
      feedback: feedback,
      improvements: (improveEl.value || "").trim()
    };

    var oldLabel = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Sending…";
    setStatus("Sending your feedback…", "");

    fetch(WORKER, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload)
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          return { ok: res.ok, data: data };
        });
      })
      .then(function (out) {
        btn.disabled = false;
        btn.textContent = oldLabel;
        if (!out.ok || !out.data.ok) {
          setStatus((out.data && out.data.error) || "Could not send feedback. Try again in a moment.", "bad");
          return;
        }
        form.reset();
        if (star5) star5.checked = true;
        setStatus("Thanks — your feedback was sent to the #feedback channel.", "ok");
      })
      .catch(function () {
        btn.disabled = false;
        btn.textContent = oldLabel;
        setStatus("Could not reach Kyro. Check your connection and try again.", "bad");
      });
  });
})();
