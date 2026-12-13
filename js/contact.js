/* Enquiry form. Sends through Formspree if configured in config.js,
   otherwise opens the visitor's email app with the message filled in. */
(function () {
  "use strict";
  var form = document.getElementById("enquiry");
  if (!form) return;
  var site = window.SITE || {};
  var endpoint = /^https:\/\/formspree\.io\/f\/\w+$/.test(site.formspree || "") ? site.formspree : "";
  var note = form.querySelector(".form-note"), status = form.querySelector(".form-status"),
      copy = form.querySelector(".copy"), button = form.querySelector("[type=submit]"), text = "";
  note.textContent = endpoint ? "Your enquiry is sent securely through Formspree."
    : "This opens your email app with your message filled in. Press send there to deliver it.";

  var wanted = new URLSearchParams(location.search).get("service");
  if (wanted) Array.prototype.forEach.call(form.service.options, function (o) {
    var slug = o.text.toLowerCase().replace(/&/g, "").replace(/[^a-z]+/g, "-");
    if (slug.indexOf(wanted) === 0) o.selected = true;
  });

  function check(f) {
    var msg = "";
    if (f.required && !f.value.trim()) msg = "This field is required.";
    else if (f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim())) msg = "Please enter a valid email address.";
    var wrap = f.closest(".field"), err = wrap.querySelector(".err");
    if (!err) { err = document.createElement("span"); err.className = "err"; err.id = f.id + "-err"; wrap.appendChild(err); }
    err.textContent = msg;
    f.setAttribute("aria-invalid", String(!!msg));
    f.setAttribute("aria-describedby", err.id);
    return !msg;
  }
  var fields = Array.prototype.slice.call(form.querySelectorAll(".field input, .field select, .field textarea"));
  fields.forEach(function (f) { f.addEventListener("input", function () { if (f.getAttribute("aria-invalid") === "true") check(f); }); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var bad = fields.filter(function (f) { return !check(f); });
    if (bad.length) { status.textContent = "Please check the highlighted fields."; bad[0].focus(); return; }
    if (form._gotcha.value) return;
    var v = function (n) { return form.elements[n].value.trim(); };

    if (endpoint) {
      button.disabled = true; status.textContent = "Sending...";
      fetch(endpoint, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
        .then(function (r) { if (!r.ok) throw new Error(); form.reset(); status.textContent = "Thank you. Your enquiry has been sent."; })
        .catch(function () { status.textContent = "Sorry, the message could not be sent. Please email " + site.email + " instead."; })
        .then(function () { button.disabled = false; });
      return;
    }
    text = "Name: " + v("name") + "\nEmail: " + v("email") + "\nCompany / Brand: " + (v("company") || "-") +
      "\nService: " + v("service") + "\nBudget: " + v("budget") + "\n\n" + v("message");
    status.textContent = "Not sent yet: press send in your email app. If nothing opened, copy your message and email it to " + site.email + ".";
    copy.hidden = false;
    window.location.href = "mailto:" + site.email + "?subject=" + encodeURIComponent("Project enquiry: " + v("service")) + "&body=" + encodeURIComponent(text);
  });
  copy.addEventListener("click", function () {
    var done = function (ok) { copy.textContent = ok ? "Copied" : "Copy not available"; };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
    else done(false);
  });
})();
