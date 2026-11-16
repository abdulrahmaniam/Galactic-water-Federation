/* Galactic Water Federation. Shared UI and team application submission. */
(function () {
  "use strict";

  var cfg = window.GWF_CONFIG || {};
  var TABLES = cfg.tables || { applications: "gwf_applications" };
  var INVITE_PLACEHOLDER = "YOUR-INVITE-HERE";
  var $ = function (selector, root) { return (root || document).querySelector(selector); };
  var $$ = function (selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  };

  /* ---------- navigation ---------- */

  var toggle = $(".nav-toggle");
  var nav = $("#site-nav");

  if (toggle && nav) {
    var setNav = function (open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      nav.dataset.open = open ? "true" : "false";
    };

    toggle.addEventListener("click", function () {
      setNav(toggle.getAttribute("aria-expanded") !== "true");
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setNav(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.dataset.open === "true") {
        setNav(false);
        toggle.focus();
      }
    });
  }

  /* ---------- helpers ---------- */

  var ready = function () {
    return typeof cfg.supabaseUrl === "string" && cfg.supabaseUrl.trim() !== "" &&
      typeof cfg.supabaseAnonKey === "string" && cfg.supabaseAnonKey.trim() !== "";
  };

  var transmit = function (table, row) {
    return fetch(String(cfg.supabaseUrl).replace(/\/+$/, "") + "/rest/v1/" + encodeURIComponent(table), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: cfg.supabaseAnonKey,
        Authorization: "Bearer " + cfg.supabaseAnonKey,
        Prefer: "return=minimal"
      },
      body: JSON.stringify(row)
    }).then(function (response) {
      if (response.ok) return;
      return response.text().then(function (text) {
        throw new Error(text.slice(0, 200) || "The list replied with status " + response.status + ".");
      });
    });
  };

  var reference = function (kind) {
    var alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    var bytes = new Uint8Array(6);
    var out = "";
    var i;

    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(bytes);
    } else {
      for (i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
    }
    for (i = 0; i < bytes.length; i += 1) out += alphabet[bytes[i] % alphabet.length];
    return "GWF-" + kind + "-" + out;
  };

  var stamp = function () {
    var d = new Date();
    var pad = function (n) { return (n < 10 ? "0" : "") + n; };
    return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate()) +
      " " + pad(d.getUTCHours()) + ":" + pad(d.getUTCMinutes()) + " UTC";
  };

  var normalizeTag = function (value) {
    var handle = String(value || "").trim().replace(/^@+/, "");
    return handle ? "@" + handle : "";
  };

  /* The invite link lives on each page as an anchor with data-discord-link.
     Until the placeholder is replaced, the redirect is disabled. */
  var discordInvite = function () {
    var link = $("a[data-discord-link]");
    var url = link ? link.getAttribute("href") : "";
    if (!url || url.indexOf(INVITE_PLACEHOLDER) !== -1) return "";
    return url;
  };

  var element = function (tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  };

  var renderReceipt = function (host, options) {
    host.textContent = "";

    var head = element("div", "receipt-head");
    head.appendChild(element("p", "receipt-kicker", options.title));
    head.appendChild(element("span", "pill " + (options.demo ? "" : "ok"), options.status));
    host.appendChild(head);

    host.appendChild(element("p", "receipt-ref", options.ref));

    var rows = element("dl", "receipt-rows");
    options.rows.forEach(function (pair) {
      var row = element("div", "receipt-row");
      row.appendChild(element("dt", null, pair[0]));
      row.appendChild(element("dd", null, pair[1]));
      rows.appendChild(row);
    });
    host.appendChild(rows);

    if (options.note) host.appendChild(element("p", "hint", options.note));

    var actions = element("div", "receipt-actions");

    if (options.invite) {
      var jump = element("a", "btn btn-primary", "Continue to Discord");
      jump.href = options.invite;
      jump.target = "_blank";
      jump.rel = "noopener";
      actions.appendChild(jump);
    }

    var again = element("button", "btn btn-ghost", "Submit another");
    again.type = "button";
    again.addEventListener("click", options.onReset);
    actions.appendChild(again);
    host.appendChild(actions);

    var redirect = element("div", "receipt-redirect");
    redirect.appendChild(element("p", null, options.redirectNote || ""));
    host.appendChild(redirect);

    host.hidden = false;
  };

  var showError = function (form, message) {
    var alert = form.querySelector(".form-alert");
    if (!alert) {
      alert = element("p", "form-alert");
      alert.setAttribute("role", "alert");
      form.appendChild(alert);
    }
    alert.textContent = message;
  };

  /* ---------- team application form ---------- */

  $$("[data-gwf-form='application']").forEach(function (panel) {
    var form = panel.querySelector("form");
    var receipt = panel.querySelector("[data-receipt]");
    if (!form || !receipt) return;

    var submit = form.querySelector('button[type="submit"]');
    var submitMarkup = submit ? submit.innerHTML : "";

    var setBusy = function (busy) {
      if (!submit) return;
      submit.disabled = busy;
      submit.innerHTML = busy ? "Sending…" : submitMarkup;
    };

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var stale = form.querySelector(".form-alert");
      if (stale) stale.remove();

      if (!form.reportValidity()) return;

      var data = new FormData(form);
      var value = function (name) {
        return String(data.get(name) || "").trim();
      };

      var row = {
        full_name: value("full_name"),
        preferred_name: value("preferred_name"),
        email: value("email"),
        discord_handle: normalizeTag(value("discord_handle"))
      };

      var demo = !ready();
      var honeypot = form.querySelector('[name="gwf_hp"]');
      var invite = discordInvite();

      setBusy(true);

      var task = (demo || (honeypot && honeypot.value.trim() !== ""))
        ? Promise.resolve()
        : transmit(TABLES.applications, row);

      task.then(function () {
        renderReceipt(receipt, {
          title: "Application received",
          status: demo ? "Preview record" : "Saved",
          demo: demo,
          ref: reference("TEAM"),
          rows: [
            ["Name", row.full_name],
            ["Preferred name", row.preferred_name],
            ["Email", row.email],
            ["Discord", row.discord_handle],
            ["Received", stamp()]
          ],
          note: demo
            ? "Preview mode. Nothing was saved. Add your Supabase project URL and anon key to js/config.js to go live."
            : "Saved to the team list. A host will follow up with you in the Discord.",
          invite: invite,
          redirectNote: invite
            ? "This page will take you to the Discord in a few seconds."
            : "No automatic redirect: the Discord invite link has not been added to this site yet.",
          onReset: function () {
            receipt.hidden = true;
            form.hidden = false;
            form.reset();
            var focusable = form.querySelector("input:not([type=hidden]), select");
            if (focusable) focusable.focus();
          }
        });

        form.hidden = true;
        receipt.focus();
        form.reset();

        if (invite) {
          window.setTimeout(function () {
            window.location.href = invite;
          }, 6000);
        }
      }).catch(function (error) {
        showError(form, "Submission failed: " + error.message);
      }).then(function () {
        setBusy(false);
      });
    });
  });
})();
