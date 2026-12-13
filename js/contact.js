/* =====================================================================
   THE BEYOND VISUALS — SMART ENQUIRY FUNNEL
   Supports Web3Forms (free 250/mo), Formspree, Email fallback,
   AND instant 1-click "Send via WhatsApp" with form validation.
   ===================================================================== */
(function () {
  "use strict";
  const form = document.getElementById("enquiry");
  if (!form) return;

  const site = window.SITE || {};
  const web3Key = (site.web3formsKey || "").trim();
  const formspree = /^https:\/\/formspree\.io\/f\/\w+$/.test(site.formspree || "") ? site.formspree : "";

  const note = form.querySelector(".form-note"),
        status = form.querySelector(".form-status"),
        copy = form.querySelector(".copy"),
        submitBtn = form.querySelector("[type=submit]");
  let lastText = "";

  /* Auto-wrap submit button + add instant "Send on WhatsApp" CTA */
  const actionsWrap = document.createElement("div");
  actionsWrap.className = "form-actions";
  submitBtn.parentNode.insertBefore(actionsWrap, submitBtn);
  actionsWrap.appendChild(submitBtn);

  let waBtn = null;
  if (site.whatsapp) {
    waBtn = document.createElement("button");
    waBtn.type = "button";
    waBtn.className = "btn btn-wa";
    waBtn.innerHTML = 'Send on WhatsApp <span class="arr" aria-hidden="true">\u2192</span>';
    actionsWrap.appendChild(waBtn);
  }

  note.textContent = web3Key
    ? "Enquiries are delivered directly to our inbox — or send instantly on WhatsApp."
    : formspree
      ? "Your enquiry is sent securely through Formspree — or send directly on WhatsApp."
      : "Fastest reply: click Send on WhatsApp, or use Send Enquiry to open your email app.";

  /* Smart URL prefill (?service=...&budget=...&message=...) */
  const params = new URLSearchParams(location.search);
  const serviceMap = {
    branding: "brand-identity",
    graphic: "graphic-design",
    social: "social-media",
    video: "video-editing",
    reels: "reels-shorts",
    youtube: "youtube-editing",
    motion: "motion-graphics",
    thumbnail: "thumbnail-design",
    other: "other"
  };
  const wantedRaw = (params.get("service") || "").toLowerCase();
  const wanted = serviceMap[wantedRaw] || wantedRaw;
  if (wanted && form.service) {
    Array.prototype.forEach.call(form.service.options, function (o) {
      const slug = o.text.toLowerCase().replace(/&/g, "").replace(/[^a-z]+/g, "-");
      if (slug.indexOf(wanted) === 0) o.selected = true;
    });
  }

  const wantedBudget = (params.get("budget") || "").toLowerCase();
  if (wantedBudget && form.budget) {
    Array.prototype.forEach.call(form.budget.options, function (o) {
      if (o.text.toLowerCase().indexOf(wantedBudget) !== -1) o.selected = true;
    });
  }

  const wantedMsg = params.get("message");
  if (wantedMsg && form.message && !form.message.value.trim()) {
    form.message.value = wantedMsg;
  }

  /* Field validation */
  function check(f, requireEmail) {
    let msg = "";
    const val = f.value.trim();
    if (f.type === "email") {
      if (requireEmail && !val) msg = "Please enter your email address.";
      else if (val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) msg = "Please enter a valid email address.";
    } else if (f.required && !val) {
      msg = "This field is required.";
    }
    const wrap = f.closest(".field");
    let err = wrap.querySelector(".err");
    if (!err) {
      err = document.createElement("span");
      err.className = "err";
      err.id = f.id + "-err";
      wrap.appendChild(err);
    }
    err.textContent = msg;
    f.setAttribute("aria-invalid", String(!!msg));
    f.setAttribute("aria-describedby", err.id);
    return !msg;
  }

  const fields = Array.prototype.slice.call(form.querySelectorAll(".field input, .field select, .field textarea"));
  fields.forEach(function (f) {
    f.addEventListener("input", function () {
      if (f.getAttribute("aria-invalid") === "true") check(f, true);
    });
  });

  function buildFormattedMessage() {
    const v = function (n) { return (form.elements[n] && form.elements[n].value || "").trim(); };
    return "Hi THE BEYOND VISUALS! New project enquiry:\n\n" +
      "Name: " + v("name") +
      (v("email") ? "\nEmail: " + v("email") : "") +
      "\nCompany / Brand: " + (v("company") || "-") +
      "\nService: " + v("service") +
      "\nBudget: " + v("budget") +
      "\n\nProject Details:\n" + v("message");
  }

  /* Instant WhatsApp send */
  if (waBtn) {
    waBtn.addEventListener("click", function () {
      const bad = fields.filter(function (f) { return !check(f, false); });
      if (bad.length) {
        status.textContent = "Please fill the highlighted fields first.";
        bad[0].focus();
        return;
      }
      if (form._gotcha && form._gotcha.value) return;
      lastText = buildFormattedMessage();
      const base = site.whatsapp;
      const url = base + (base.indexOf("?") === -1 ? "?" : "&") + "text=" + encodeURIComponent(lastText);
      status.textContent = "Opening WhatsApp with your project brief ready to send...";
      copy.hidden = false;
      window.open(url, "_blank", "noopener");
    });
  }

  /* Main Form Submit (Web3Forms -> Formspree -> Mailto fallback) */
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const bad = fields.filter(function (f) { return !check(f, true); });
    if (bad.length) {
      status.textContent = "Please check the highlighted fields.";
      bad[0].focus();
      return;
    }
    if (form._gotcha && form._gotcha.value) return;

    const v = function (n) { return (form.elements[n] && form.elements[n].value || "").trim(); };

    if (web3Key) {
      submitBtn.disabled = true;
      status.textContent = "Sending your enquiry...";
      const payload = {
        access_key: web3Key,
        subject: "New Enquiry (" + v("service") + ") — " + v("name"),
        from_name: "THE BEYOND VISUALS Website",
        name: v("name"),
        email: v("email"),
        company: v("company") || "-",
        service: v("service"),
        budget: v("budget"),
        message: v("message")
      };
      fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload)
      })
        .then(function (r) { return r.json(); })
        .then(function (data) {
          if (!data || !data.success) throw new Error();
          form.reset();
          status.textContent = "Thank you! Your enquiry has been sent. We'll reply shortly.";
          copy.hidden = true;
        })
        .catch(function () {
          status.textContent = "Could not send right now. Please click 'Send on WhatsApp' or email " + site.email + ".";
        })
        .finally(function () { submitBtn.disabled = false; });
      return;
    }

    if (formspree) {
      submitBtn.disabled = true;
      status.textContent = "Sending your enquiry...";
      fetch(formspree, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
        .then(function (r) {
          if (!r.ok) throw new Error();
          form.reset();
          status.textContent = "Thank you! Your enquiry has been sent.";
        })
        .catch(function () {
          status.textContent = "Could not send right now. Try 'Send on WhatsApp' or email " + site.email + ".";
        })
        .finally(function () { submitBtn.disabled = false; });
      return;
    }

    /* Mailto fallback */
    lastText = buildFormattedMessage();
    status.textContent = "Email app opened — press send there, or click 'Send on WhatsApp' for instant reply.";
    copy.hidden = false;
    window.location.href = "mailto:" + site.email +
      "?subject=" + encodeURIComponent("Project enquiry: " + v("service")) +
      "&body=" + encodeURIComponent(lastText);
  });

  if (copy) {
    copy.addEventListener("click", function () {
      const done = function (ok) { copy.textContent = ok ? "Copied!" : "Copy not available"; };
      if (navigator.clipboard) navigator.clipboard.writeText(lastText).then(function () { done(true); }, function () { done(false); });
      else done(false);
    });
  }
})();
