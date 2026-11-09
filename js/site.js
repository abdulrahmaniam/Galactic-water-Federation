/* Galactic Water Federation. Shared UI and registry submission. */
(function () {
  "use strict";

  var cfg = window.GWF_CONFIG || {};
  var TABLES = cfg.tables || { applications: "gwf_applications", endowments: "gwf_endowments" };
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

  /* ---------- registry helpers ---------- */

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
        throw new Error(text.slice(0, 200) || "The registry replied with status " + response.status + ".");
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
    var again = element("button", "btn btn-ghost", "Submit another");
    again.type = "button";
    again.addEventListener("click", options.onReset);
    actions.appendChild(again);
    host.appendChild(actions);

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

  /* ---------- forms ---------- */

  $$("[data-gwf-form]").forEach(function (panel) {
    var kind = panel.getAttribute("data-gwf-form");
    var form = panel.querySelector("form");
    var receipt = panel.querySelector("[data-receipt]");
    if (!form || !receipt) return;

    var submit = form.querySelector('button[type="submit"]');
    var submitMarkup = submit ? submit.innerHTML : "";

    var tierButtons = $$(".tier[data-amount]", form);
    var customField = $("[data-custom-field]", form);
    var customInput = $("[data-custom-input]", form);
    var amountInput = $("[data-amount-input]", form);
    var tierInput = $("[data-tier-input]", form);
    var amountDisplay = $("[data-amount-display]");
    var tierDisplay = $("[data-tier-display]");
    var instrument = $("[data-instrument]", form);
    var instrumentDisplay = $("[data-instrument-display]");
    var selected = 500;

    var money = function (value) {
      return Number(value).toLocaleString("en-US");
    };

    var setTier = function (button, focus) {
      if (!button) return;

      tierButtons.forEach(function (other) {
        other.setAttribute("aria-pressed", other === button ? "true" : "false");
      });

      var value = button.getAttribute("data-amount");
      var tierName = button.getAttribute("data-tier");

      if (tierInput) tierInput.value = tierName;
      if (tierDisplay) tierDisplay.textContent = tierName;

      if (value === "custom") {
        selected = null;
        if (customField) customField.hidden = false;
        if (amountInput) amountInput.value = "";
        if (customInput) {
          customInput.required = true;
          if (focus) customInput.focus();
        }
        if (amountDisplay) amountDisplay.textContent = customInput && customInput.value ? money(customInput.value) : "0";
      } else {
        selected = Number(value);
        if (customField) customField.hidden = true;
        if (customInput) {
          customInput.required = false;
          customInput.value = "";
          customInput.setCustomValidity("");
        }
        if (amountInput) amountInput.value = String(selected);
        if (amountDisplay) amountDisplay.textContent = money(selected);
      }
    };

    tierButtons.forEach(function (button) {
      button.addEventListener("click", function () { setTier(button, false); });
    });

    if (customInput) {
      customInput.addEventListener("input", function () {
        customInput.setCustomValidity("");
        if (amountDisplay) amountDisplay.textContent = customInput.value ? money(customInput.value) : "0";
      });
    }

    if (instrument && instrumentDisplay) {
      instrument.addEventListener("change", function () {
        instrumentDisplay.textContent = instrument.value;
      });
    }

    if (tierButtons.length) {
      var preset = tierButtons.filter(function (button) {
        return button.getAttribute("aria-pressed") === "true";
      })[0];
      setTier(preset || tierButtons[0], false);
    }

    var setBusy = function (busy) {
      if (!submit) return;
      submit.disabled = busy;
      submit.innerHTML = busy ? "Transmitting…" : submitMarkup;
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

      var amount = null;

      if (kind === "endowment") {
        amount = selected === null ? Number(value("custom_amount")) : selected;
        if (!isFinite(amount) || amount < 100) {
          if (customInput) {
            customInput.setCustomValidity("Enter an endowment of at least 100 credits.");
            customInput.reportValidity();
          }
          return;
        }
        if (customInput) customInput.setCustomValidity("");
        if (amountInput) amountInput.value = String(amount);
      }

      var row = kind === "application" ? {
        full_name: value("full_name"),
        sector: value("sector"),
        discord_handle: normalizeTag(value("discord_handle")),
        intake_volume: Number(value("intake_volume")),
        tier: value("tier")
      } : {
        amount: amount,
        tier: value("endowment_tier"),
        donor_name: value("donor_name"),
        billing_email: value("billing_email"),
        billing_sector: value("billing_sector"),
        instrument: value("instrument")
      };

      var table = kind === "application" ? TABLES.applications : TABLES.endowments;
      var demo = !ready();
      var honeypot = form.querySelector('[name="gwf_hp"]');

      setBusy(true);

      var task = (demo || (honeypot && honeypot.value.trim() !== ""))
        ? Promise.resolve()
        : transmit(table, row);

      task.then(function () {
        var rows = kind === "application" ? [
          ["Applicant", value("full_name")],
          ["Sector", value("sector")],
          ["Registry tag", normalizeTag(value("discord_handle"))],
          ["Declared intake", Number(value("intake_volume")).toFixed(1) + " L / cycle"],
          ["Tier", value("tier")],
          ["Received", stamp()]
        ] : [
          ["Endowment", money(amount) + " CR"],
          ["Manifest", value("endowment_tier")],
          ["Allocation", "General Fluid Reserve"],
          ["Instrument", value("instrument")],
          ["Billing sector", value("billing_sector")],
          ["Received", stamp()]
        ];

        renderReceipt(receipt, {
          title: kind === "application" ? "Application registered" : "Endowment registered",
          status: demo ? "Preview record" : "Transmitted",
          demo: demo,
          ref: reference(kind === "application" ? "APP" : "FND"),
          rows: rows,
          note: demo
            ? "Preview mode. This record was not transmitted. Add your Supabase project URL and anon key to js/config.js to go live."
            : (kind === "application"
              ? "Logged to the GWF registry. The Directorate of Personnel reviews within six cycles."
              : "Recorded against the General Fluid Reserve. No live currency was processed."),
          onReset: function () {
            receipt.hidden = true;
            form.hidden = false;
            form.reset();
            if (kind === "endowment") {
              var first = tierButtons[0];
              if (first) setTier(first, false);
              if (instrument && instrumentDisplay) instrumentDisplay.textContent = instrument.value;
            }
            var focusable = form.querySelector("input:not([type=hidden]), select");
            if (focusable) focusable.focus();
          }
        });

        form.hidden = true;
        receipt.focus();
        form.reset();
      }).catch(function (error) {
        showError(form, "Registry submission failed: " + error.message);
      }).then(function () {
        setBusy(false);
      });
    });
  });
})();
