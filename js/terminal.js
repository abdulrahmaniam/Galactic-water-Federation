/* Galactic Water Federation. Winner matrix terminal.
   Keys are stored as SHA-256 digests so the plaintext never appears in the
   source. Rotate a key by replacing its digest below (see README). */
(function () {
  "use strict";

  var RANKS = {
    "e6c3da5b206634d7f3f3586d747ffdb36b5c675757b380c6a5fe5c570c714349": {
      code: "Ω-I",
      rank: "Prime Volumetric Architect",
      note: "Your intake has been reconciled against forty-one sectors and the result was not close. Other cadets are measured against your returns."
    },
    "1ba3d16e9881959f8c9a9762854f72c6e6321cdd44358a10a4e939033117eab9": {
      code: "Ω-II",
      rank: "Quadrant Hydration Sovereign",
      note: "Twelve sub-indices, one conclusion. Your saturation profile is certified superior in every monitored quadrant."
    },
    "3acb59306ef6e660cf832d1d34c4fba3d88d616f0bb5c2a9e0f82d18ef6fc167": {
      code: "Ω-III",
      rank: "Orbital Glug Adjudicator",
      note: "You exceeded the hydration ceiling for three consecutive cycles. The Council has stopped calling it an anomaly."
    }
  };

  var form = document.getElementById("key-form");
  var input = document.getElementById("key");
  var status = document.getElementById("key-status");
  var vault = document.getElementById("vault");
  var keySubmit = document.getElementById("key-submit");
  var lockButton = document.getElementById("lock-session");
  var attemptsEl = document.querySelector("[data-attempts]");

  if (!form || !input || !status || !vault) return;

  var MAX = 5;
  var LOCK_MS = 30000;
  var left = MAX;
  var lockTimer = null;

  var setStatus = function (message, state) {
    status.textContent = message;
    if (state) status.setAttribute("data-state", state);
    else status.removeAttribute("data-state");
  };

  var setAttempts = function () {
    if (attemptsEl) attemptsEl.textContent = String(left).padStart(2, "0") + " / 05";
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
        setStatus("Session locked. Retry in " + remaining + "s.", "error");
        return;
      }
      clearInterval(lockTimer);
      lockTimer = null;
      left = MAX;
      setAttempts();
      input.disabled = false;
      input.focus();
      setStatus("Session restored. Five attempts available.");
    };

    if (lockTimer) clearInterval(lockTimer);
    tick();
    lockTimer = setInterval(tick, 500);
  };

  var reveal = function (profile) {
    var code = vault.querySelector("[data-rank-code]");
    var name = vault.querySelector("[data-rank-name]");
    var note = vault.querySelector("[data-rank-note]");

    if (code) code.textContent = profile.code;
    if (name) name.textContent = profile.rank;
    if (note) note.textContent = profile.note;

    vault.hidden = false;
    input.value = "";
    input.disabled = true;
    if (keySubmit) keySubmit.disabled = true;
    setStatus("Key accepted. Clearance granted.", "ok");
    vault.focus();
    vault.scrollIntoView({ block: "center", behavior: "smooth" });
  };

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (lockTimer) return;

    var value = input.value.trim().toLowerCase();
    if (!value) {
      setStatus("Enter a verification key.", "error");
      input.focus();
      return;
    }

    if (!window.crypto || !window.crypto.subtle) {
      setStatus("Verification requires a secure context. Open over https or http://localhost.", "error");
      return;
    }

    setStatus("Decrypting key against sealed matrix…");
    input.disabled = true;

    digest(value).then(function (hash) {
      var profile = RANKS[hash];

      if (profile) {
        reveal(profile);
        return;
      }

      left -= 1;
      setAttempts();
      input.value = "";
      input.focus();

      if (left <= 0) {
        setStatus("Verification failed. All five attempts exhausted.", "error");
        lockout();
        return;
      }

      input.disabled = false;
      setStatus("Key rejected. " + left + " attempt" + (left === 1 ? "" : "s") + " remaining.", "error");
    }).catch(function () {
      input.disabled = false;
      setStatus("Decryption fault. Try again.", "error");
    });
  });

  if (lockButton) {
    lockButton.addEventListener("click", function () {
      vault.hidden = true;
      input.disabled = false;
      if (keySubmit) keySubmit.disabled = false;
      left = MAX;
      setAttempts();
      input.value = "";
      setStatus("Session locked. Key required.");
      input.focus();
    });
  }
})();
