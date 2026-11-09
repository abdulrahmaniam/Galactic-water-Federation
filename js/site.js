/* GWF site behaviour. No framework, no trackers. */
(function () {
  "use strict";

  var config = window.GWF_CONFIG || {};
  var table = config.table || "gwf_host_applications";
  var formPanel = document.querySelector("[data-gwf-form='host']");
  var form = formPanel ? formPanel.querySelector("form") : null;
  var receipt = formPanel ? formPanel.querySelector("[data-receipt]") : null;
  var submitButton = form ? form.querySelector("button[type='submit']") : null;
  var inviteLinks = Array.prototype.slice.call(document.querySelectorAll("[data-discord-link]"));
  var invite = inviteLinks.length ? inviteLinks[0].getAttribute("href") : "";
  var inviteIsPlaceholder = !invite || /REPLACE-ME/i.test(invite);
  var redirectTimer = null;

  /* Navigation */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector("#site-nav");

  if (toggle && nav) {
    var setNav = function (open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
      nav.setAttribute("data-open", open ? "true" : "false");
    };

    toggle.addEventListener("click", function () {
      setNav(toggle.getAttribute("aria-expanded") !== "true");
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setNav(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setNav(false);
        toggle.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (toggle.getAttribute("aria-expanded") !== "true") return;
      if (nav.contains(event.target) || toggle.contains(event.target)) return;
      setNav(false);
    });
  }

  /* A visible message instead of a dead placeholder link. */
  var toast = document.createElement("div");
  toast.className = "site-toast";
  toast.setAttribute("role", "status");
  toast.setAttribute("aria-live", "polite");
  document.body.appendChild(toast);

  var toastTimer = null;
  function say(message) {
    toast.textContent = message;
    toast.classList.add("is-open");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("is-open");
    }, 6500);
  }

  inviteLinks.forEach(function (link) {
    if (!inviteIsPlaceholder) return;
    link.addEventListener("click", function (event) {
      event.preventDefault();
      say("The Discord invite has not been set yet. Replace the placeholder link before launch.");
    });
  });

  /* Host application */
  if (!form || !receipt || !formPanel) return;

  var errorBox = null;
  var defaultButtonText = submitButton ? submitButton.textContent : "Send application";

  function field(name) {
    var element = form.elements[name];
    return element ? String(element.value || "").trim() : "";
  }

  function configured() {
    return Boolean(config.supabaseUrl && config.supabaseAnonKey);
  }

  function clean(value) {
    return value.replace(/\s+/g, " ").trim();
  }

  function handle(value) {
    var name = value.replace(/^@+/, "").replace(/\s+/g, "");
    return name ? "@" + name : "";
  }

  function reference() {
    var bytes = new Uint8Array(4);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(bytes);
    } else {
      for (var i = 0; i < bytes.length; i += 1) {
        bytes[i] = Math.floor(Math.random() * 256);
      }
    }
    return "GWF-" + Array.prototype.map.call(bytes, function (byte) {
      return byte.toString(16).padStart(2, "0");
    }).join("").toUpperCase();
  }

  function stamp() {
    try {
      return new Intl.DateTimeFormat(undefined, {
        dateStyle: "medium",
        timeStyle: "short"
      }).format(new Date());
    } catch (error) {
      return new Date().toLocaleString();
    }
  }

  function clearError() {
    if (errorBox && errorBox.parentNode) errorBox.parentNode.removeChild(errorBox);
    errorBox = null;
  }

  function showError(message) {
    clearError();
    errorBox = document.createElement("p");
    errorBox.className = "form-alert";
    errorBox.setAttribute("role", "alert");
    errorBox.textContent = message;
    formPanel.appendChild(errorBox);
  }

  function setBusy(busy) {
    if (!submitButton) return;
    submitButton.disabled = busy;
    submitButton.textContent = busy ? "Sending..." : defaultButtonText;
    form.setAttribute("aria-busy", busy ? "true" : "false");
  }

  function transmit(row) {
    var base = String(config.supabaseUrl).replace(/\/+$/, "");
    var url = base + "/rest/v1/" + encodeURIComponent(table);
    return fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": config.supabaseAnonKey,
        "Authorization": "Bearer " + config.supabaseAnonKey,
        "Prefer": "return=minimal"
      },
      body: JSON.stringify(row)
    }).then(function (response) {
      if (response.ok) return;
      return response.text().then(function (text) {
        throw new Error(text || "The form could not be sent.");
      });
    });
  }

  function addRow(list, label, value) {
    var row = document.createElement("div");
    row.className = "receipt-row";
    var dt = document.createElement("dt");
    dt.textContent = label;
    var dd = document.createElement("dd");
    dd.textContent = value;
    row.appendChild(dt);
    row.appendChild(dd);
    list.appendChild(row);
  }

  function renderReceipt(data) {
    clearTimeout(redirectTimer);
    clearError();
    receipt.innerHTML = "";

    var head = document.createElement("div");
    head.className = "receipt-head";
    var kicker = document.createElement("p");
    kicker.className = "receipt-kicker";
    kicker.textContent = data.demo ? "Preview record" : "Transmitted";
    var status = document.createElement("span");
    status.className = "pill " + (data.demo ? "accent" : "ok");
    status.textContent = data.demo ? "Not sent" : "Stored";
    head.appendChild(kicker);
    head.appendChild(status);

    var title = document.createElement("h3");
    title.textContent = "Application received";

    var ref = document.createElement("p");
    ref.className = "receipt-ref";
    ref.textContent = data.reference;

    var rows = document.createElement("dl");
    rows.className = "receipt-rows";
    data.rows.forEach(function (pair) {
      addRow(rows, pair[0], pair[1] || "Not given");
    });

    var note = document.createElement("p");
    note.className = "hint";
    note.textContent = data.note;

    var actions = document.createElement("div");
    actions.className = "receipt-actions";

    if (invite && !inviteIsPlaceholder) {
      var discord = document.createElement("a");
      discord.className = "btn btn-primary";
      discord.href = invite;
      discord.textContent = "Continue to Discord";
      actions.appendChild(discord);
    }

    var reset = document.createElement("button");
    reset.type = "button";
    reset.className = "btn btn-ghost";
    reset.textContent = "Send another application";
    reset.addEventListener("click", function () {
      clearTimeout(redirectTimer);
      form.hidden = false;
      receipt.hidden = true;
      receipt.innerHTML = "";
      form.reset();
      clearError();
      form.querySelector("input, select, textarea").focus();
    });
    actions.appendChild(reset);

    receipt.appendChild(head);
    receipt.appendChild(title);
    receipt.appendChild(ref);
    receipt.appendChild(rows);
    receipt.appendChild(note);
    receipt.appendChild(actions);
    form.hidden = true;
    receipt.hidden = false;
    receipt.focus();

    if (data.redirect && invite) {
      redirectTimer = setTimeout(function () {
        window.location.href = invite;
      }, 4200);
    }
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (submitButton && submitButton.disabled) return;
    clearError();

    if (!form.reportValidity()) return;

    var row = {
      full_name: clean(field("full_name")),
      preferred_name: clean(field("preferred_name")) || null,
      email: field("email"),
      discord_handle: handle(field("discord_handle")),
      consented_at: new Date().toISOString()
    };

    if (!row.full_name || !row.email || !row.discord_handle) {
      showError("Fill in your name, email, and Discord username.");
      return;
    }

    var honeypot = form.elements.gwf_hp;
    if (honeypot && String(honeypot.value || "").trim()) return;

    var demo = !configured();
    setBusy(true);

    var task = demo ? Promise.resolve() : transmit(row);

    task.then(function () {
      renderReceipt({
        demo: demo,
        reference: reference(),
        rows: [
          ["Name", row.full_name],
          ["Preferred name", row.preferred_name],
          ["Email", row.email],
          ["Discord", row.discord_handle],
          ["Received", stamp()]
        ],
        note: demo
          ? "Preview mode: this application was not sent. Add the Supabase URL and anon key in js/config.js to store real applications."
          : "An organizer will read this. If it is a fit, they will contact you on Discord or by email.",
        redirect: !demo && !inviteIsPlaceholder
      });
      form.reset();
      setBusy(false);
    }).catch(function () {
      showError("The application could not be sent. Try again, or ask an organizer in the Discord.");
      setBusy(false);
    });
  });
})();
