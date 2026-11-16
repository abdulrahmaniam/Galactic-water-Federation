/* Galactic Water Federation. Winners portal: key check + fullscreen reveal.
   Keys are stored as SHA-256 digests (input is trimmed and lowercased before
   hashing) so the plaintext never appears in the source. The check runs
   entirely in the browser, on the live site — nothing is transmitted. */
(function () {
  "use strict";

  var PROFILES = {
    "b7a9fb4483c849c1e9c8d6f0bf8585e311d6359a5eb180841aaf485a8d022f1b": "ov-first",
    "6298bb256e34a7bf5ef62de79552b1ec43f816687169832dd97c0b5ae14d683a": "ov-second",
    "c7e62d752902dacc2ab1c118b1c2573831d8837971fd6f2e7fd8f0aa5119c005": "ov-third"
  };

  var form = document.getElementById("key-form");
  var input = document.getElementById("key");
  var status = document.getElementById("key-status");

  if (!form || !input) return;

  /* If the status line was edited out of the page, rebuild it so the check
     can still report what happened (and so a missing element can never
     silently disable the key check again). */
  if (!status) {
    status = document.createElement("p");
    status.id = "key-status";
    status.className = "key-status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    form.appendChild(status);
  }

  var MAX = 5;
  var LOCK_MS = 30000;
  var left = MAX;
  var lockTimer = null;
  var openOverlay = null;
  var lastFocus = null;

  var setStatus = function (message, state) {
    status.textContent = message;
    if (state) status.setAttribute("data-state", state);
    else status.removeAttribute("data-state");
  };

  var digest = function (text) {
    var bytes = new TextEncoder().encode(text);
    return crypto.subtle.digest("SHA-256", bytes).then(function (buffer) {
      return Array.prototype.map.call(new Uint8Array(buffer), function (byte) {
        return byte.toString(16).padStart(2, "0");
      }).join("");
    });
  };

  var lockout = function () {
    input.disabled = true;
    input.blur();
    var end = Date.now() + LOCK_MS;

    var tick = function () {
      var remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      if (remaining > 0) {
        setStatus("Locked. Retry in " + remaining + "s.", "error");
        return;
      }
      clearInterval(lockTimer);
      lockTimer = null;
      left = MAX;
      input.disabled = false;
      input.focus();
      setStatus("Session restored. Five attempts available.");
    };

    if (lockTimer) clearInterval(lockTimer);
    tick();
    lockTimer = setInterval(tick, 500);
  };

  /* ---------- fullscreen reveal ---------- */

  var open = function (id) {
    var overlay = document.getElementById(id);
    if (!overlay) return;
    lastFocus = document.activeElement;
    openOverlay = overlay;
    overlay.hidden = false;
    document.body.style.overflow = "hidden";
    var closer = overlay.querySelector("[data-overlay-close]");
    if (closer) closer.focus();
  };

  var close = function () {
    if (!openOverlay) return;
    openOverlay.hidden = true;
    openOverlay = null;
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    lastFocus = null;
  };

  document.addEventListener("keydown", function (event) {
    if (!openOverlay) return;

    if (event.key === "Escape") {
      close();
      return;
    }

    /* Keep Tab inside the open overlay. */
    if (event.key === "Tab") {
      var focusables = openOverlay.querySelectorAll("a[href], button:not([disabled])");
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  Array.prototype.forEach.call(document.querySelectorAll("[data-overlay-close]"), function (button) {
    button.addEventListener("click", close);
  });

  /* ---------- key check ---------- */

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (lockTimer) return;

    var value = input.value.trim().toLowerCase();
    if (!value) {
      setStatus("Enter your winner key.", "error");
      input.focus();
      return;
    }

    if (!window.crypto || !window.crypto.subtle) {
      setStatus("Verification needs a secure context. Open the page over https or http://localhost.", "error");
      return;
    }

    setStatus("Checking key…");
    input.disabled = true;

    digest(value).then(function (hash) {
      var overlayId = PROFILES[hash];

      if (overlayId) {
        setStatus("Key accepted. Winner verified.", "ok");
        input.value = "";
        open(overlayId);
        input.disabled = false;
        return;
      }

      left -= 1;
      input.value = "";
      input.focus();

      if (left <= 0) {
        setStatus("Not a winner key. All five attempts used.", "error");
        lockout();
        return;
      }

      input.disabled = false;
      setStatus("Key not recognised. " + left + " attempt" + (left === 1 ? "" : "s") + " remaining.", "error");
    }).catch(function () {
      input.disabled = false;
      setStatus("Something went wrong. Try again.", "error");
    });
  });
})();
