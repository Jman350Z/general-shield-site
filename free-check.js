/* General Shield — instant free check (free-check.html).
   Sends the form, with the visitor's permission attestation, to the
   General Shield checker API and renders the plain-English result here.
   API data is rendered with textContent only, never as HTML.
   Public signals only; the mailto fallback on the page covers JS-off. */
(function () {
  "use strict";
  var API = "https://gfi-shield-free-check.jeffpruden288.workers.dev/api/free-check";
  var form = document.getElementById("shield-check-form");
  var out = document.getElementById("shield-check-result");
  if (!form || !out) return;
  function el(tag, text, cls) {
    var n = document.createElement(tag);
    if (text) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  }
  var LABEL = { pass: "Looking good", warn: "Improve", fail: "Fix first", info: "Good to know" };
  function render(d) {
    out.replaceChildren();
    out.appendChild(el("h3", d.summary.headline));
    out.appendChild(el("p", "Checked " + (d.finalUrl || d.checkedUrl) + " at " +
      new Date(d.checkedAt).toLocaleString() + " — public signals only.", "shield-check-meta"));
    var c = d.summary.counts;
    out.appendChild(el("p", c.pass + " looking good · " + c.warn + " to improve · " +
      c.fail + " to fix first · " + c.info + " good to know", "shield-check-counts"));
    if (d.summary.fixFirst.length) {
      out.appendChild(el("h4", "Fix these first"));
      var ol = el("ol");
      d.summary.fixFirst.forEach(function (f) { ol.appendChild(el("li", f.title + " — " + f.fix)); });
      out.appendChild(ol);
    }
    var list = el("ul", null, "shield-check-list");
    d.checks.forEach(function (ch) {
      var li = el("li", null, "shield-check-" + ch.status);
      li.appendChild(el("strong", (LABEL[ch.status] || ch.status) + ": " + ch.title));
      li.appendChild(el("p", ch.whatItMeans));
      li.appendChild(el("p", "Fix: " + ch.fix));
      if (ch.evidence) li.appendChild(el("p", ch.evidence, "shield-check-evidence"));
      list.appendChild(li);
    });
    out.appendChild(list);
    out.appendChild(el("p", d.limits, "shield-check-limits"));
    var cta = el("p", null, "shield-check-cta");
    cta.appendChild(el("strong", "Want the whole house checked, not just the front door? "));
    cta.appendChild(document.createTextNode(
      d.nextSteps.deepScan.name + " — " + d.nextSteps.deepScan.price + ". " + d.nextSteps.deepScan.what +
      " " + d.nextSteps.monthlyWatch.name + " — " + d.nextSteps.monthlyWatch.price + ". " +
      d.nextSteps.monthlyWatch.what + " "));
    var a = el("a", "See services and honest prices →");
    a.href = "index.html#services";
    cta.appendChild(a);
    out.appendChild(cta);
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var btn = form.querySelector("[type=submit]");
    if (btn.disabled) return;
    var fd = new FormData(form);
    if (!fd.get("permissionAttestation")) {
      out.replaceChildren(el("p", "Please confirm you own this website or are authorized by its owner — we never check a site without permission.", "shield-check-error"));
      return;
    }
    var label = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Checking…";
    out.replaceChildren(el("p", "Checking your public signals… this takes a few seconds.", "shield-check-meta"));
    fetch(API, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        businessName: fd.get("businessName"), contactName: fd.get("contactName"),
        contactEmail: fd.get("contactEmail"), website: fd.get("website"),
        permissionAttestation: true, attestationVersion: "2026-12-10-v1"
      })
    }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) { return { r: r, d: d }; });
      })
      .then(function (x) {
        if (x.r.status === 429) throw new Error(x.d.error ||
          "That site (or your connection) has hit the free check's hourly limit. Please try again in about an hour, or email us and we will run it for you.");
        if (!x.d.ok) throw new Error(x.d.error || "The check could not run. Please try again in a few minutes.");
        render(x.d);
      })
      .catch(function (err) {
        out.replaceChildren(el("p", (err && err.message) ||
          "The checker could not be reached. Please try again in a few minutes, or email us at jeffprudengficompany@gmail.com.", "shield-check-error"));
      })
      .finally(function () { btn.disabled = false; btn.textContent = label; });
  });
})();
