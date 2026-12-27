(function () {
  "use strict";
  var F = window.Finder;
  var LEAD = "https://clients.eyetoad.com/lead/send.php";
  var shown = Date.now();
  var quiz = document.getElementById("quiz");
  var steps = quiz.querySelectorAll(".step");
  var back = document.getElementById("back"), next = document.getElementById("next");
  var err = document.getElementById("quiz-error");
  var result = document.getElementById("result");
  var match = document.getElementById("match");
  var at = 0, summary = null;

  var LABELS = { who: "Who sleeps on it", position: "Sleep position", weight: "Body weight", firm: "Firmness liked", hot: "Sleeps hot", budget: "Budget", size: "Size", special: "Special needs" };
  var REQUIRED = { who: "who will sleep on it", position: "a sleep position", firm: "a firmness", hot: "an answer", budget: "a budget", size: "a size" };

  function el(tag, text, cls) {
    var n = document.createElement(tag);
    if (text) { n.textContent = text; }
    if (cls) { n.className = cls; }
    return n;
  }
  function checked(name) { return Array.prototype.slice.call(quiz.querySelectorAll('input[name="' + name + '"]:checked')); }
  function val(name) { var c = checked(name)[0]; return c ? c.value : ""; }
  function text(name) { return checked(name).map(function (i) { return i.nextElementSibling.textContent; }).join(", "); }
  function answers() {
    return { who: val("who"), position: val("position"), weight: val("weight"), firm: val("firm"), hot: val("hot"), budget: val("budget"), size: val("size"), special: checked("special").map(function (i) { return i.value; }) };
  }

  function show(i, focus) {
    at = i;
    Array.prototype.forEach.call(steps, function (s, n) { s.hidden = n !== i; });
    back.hidden = i === 0;
    next.textContent = i === steps.length - 1 ? "See my result" : "Next";
    document.getElementById("step-count").textContent = "Question " + (i + 1) + " of " + steps.length;
    document.getElementById("bar").value = i + 1;
    err.textContent = "";
    if (focus) { steps[i].focus(); }
  }

  back.addEventListener("click", function () { show(at - 1, true); });
  quiz.addEventListener("change", function () { err.textContent = ""; });
  quiz.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = steps[at].getAttribute("data-name");
    if (REQUIRED[name] && !val(name)) { err.textContent = "Please pick " + REQUIRED[name] + " to continue."; return; }
    if (at < steps.length - 1) { show(at + 1, true); return; }
    render();
  });

  function feet(id) { return Math.max(0, Number(document.getElementById(id).value) || 0); }
  document.getElementById("room-go").addEventListener("click", function () {
    var out = document.getElementById("room-out");
    out.textContent = "";
    var w = feet("rwf") * 12 + feet("rwi"), l = feet("rlf") * 12 + feet("rli");
    if (w < 36 || l < 36) { out.appendChild(el("p", "Please enter the room width and length in feet.", "error")); return; }
    var list = F.fits(w, l, feet("clear"), feet("frame"), Number(document.getElementById("sides").value));
    var yes = list.filter(function (z) { return z.fits; }), no = list.filter(function (z) { return !z.fits; });
    function line(z) { return z.name + " (" + z.w + " x " + z.l + " in)"; }
    out.appendChild(el("p", yes.length ? "Fits with your walking space: " + yes.map(line).join(", ") + "." : "No standard size fits with that much walking space. Try less space, or one side against a wall."));
    if (yes.length && no.length) { out.appendChild(el("p", "Too tight: " + no.map(line).join(", ") + ".", "hint")); }
  });

  function checklist(a) {
    var items = [
      "Lie on it in your usual position for several minutes before you decide.",
      "Trial period: how many nights, when it starts, and any minimum break-in time.",
      "Returns: every fee (return, pickup, restocking, exchange) and whether you get a refund or only an exchange. Get it in writing.",
      "Warranty: read it before you buy. Length, what counts as a defect, prorating, who pays shipping, and what voids it.",
      "Law tag: read it. New materials or secondhand? Month and year made? Filling listed?",
      "Total price: mattress, base, delivery, setup, haul-away, sales tax and delivery fee.",
      "Delivery: date, stairs and doorway fit, and who sets it up.",
      "Old mattress: will they take it, and what does that cost?",
      "Base: does your current frame or foundation meet the warranty rules?"
    ];
    if (a.who === "two") { items.push("Two people: test it together. Ask about different firmness per side, or a split king (two Twin XL mattresses)."); }
    if (a.who === "child") { items.push("Child's bed: check the height against any guard rail. A crib needs a crib mattress, which has its own safety rules."); }
    if (a.special.indexOf("bunk") > -1) { items.push("Bunk bed: match the size and maximum mattress thickness marked on the bunk."); }
    if (a.special.indexOf("adjustable") > -1) { items.push("Adjustable base: get written confirmation the mattress is approved for it."); }
    if (a.special.indexOf("rv") > -1 || a.size === "RV or custom") { items.push("Camper or custom: measure width, length, corner cuts and maximum height. Do not assume a home size fits. Ask if custom orders can be returned."); }
    if (a.special.indexOf("dry") > -1) { items.push("Dry air: ask what care the maker advises and whether anything about humidity is in the warranty."); }
    if (a.hot === "yes") { items.push("Sleeping hot: ask what the top layers and cover are made of, and use the trial to judge heat."); }
    return items;
  }

  function link(href, label) { var x = el("a", label); x.href = href; return x; }

  function render() {
    var a = answers();
    var f = F.firmness(a), t = F.types(a);
    var firmLine = f.word + " (about " + f.lo + " to " + f.hi + " on a 10-point scale)";
    summary = { a: a, firmness: firmLine, types: t.map(function (x) { return x.name; }).join(", ") };

    result.textContent = "";
    result.appendChild(el("h2", "Your result"));
    result.appendChild(el("p", "Firmness to try: " + firmLine, "big"));
    result.appendChild(el("p", "Sellers do not all use the same scale, and labels like \"medium\" can feel different. Trust how it feels to you.", "hint"));
    result.appendChild(el("h3", "Types to try first"));
    t.forEach(function (x) {
      var d = el("div", "", "type");
      d.appendChild(el("h3", x.name));
      d.appendChild(el("p", x.about));
      if (x.why.length) { d.appendChild(el("p", "Listed because " + x.why.join("; ") + ".", "hint")); }
      result.appendChild(d);
    });
    result.appendChild(el("p", "This is a general shopping guide, not medical advice. If you have a medical need or ongoing discomfort, ask a doctor.", "hint"));

    result.appendChild(el("h3", "Your shopping checklist"));
    var picked = el("p", "Size: " + text("size") + ". Budget: " + text("budget") + ". Try: " + summary.types + ". Firmness: " + f.lo + " to " + f.hi + " of 10.");
    result.appendChild(picked);
    var ul = el("ul", "", "checklist");
    checklist(a).forEach(function (s) { ul.appendChild(el("li", s)); });
    result.appendChild(ul);
    var src = el("p", "Sources: ", "ck");
    src.appendChild(link("https://consumer.ftc.gov/articles/warranties", "FTC on warranties"));
    src.appendChild(document.createTextNode(", "));
    src.appendChild(link("https://colorado.public.law/statutes/crs_25-5-307", "Colorado tag law"));
    if (a.who === "child") { src.appendChild(document.createTextNode(", ")); src.appendChild(link("https://www.cpsc.gov/FAQ/Crib-Mattresses", "CPSC on crib mattresses")); }
    if (a.special.indexOf("bunk") > -1) { src.appendChild(document.createTextNode(", ")); src.appendChild(link("https://www.cpsc.gov/Business--Manufacturing/Business-Education/Business-Guidance/Bunk-Beds", "CPSC on bunk beds")); }
    src.appendChild(document.createTextNode(". Checked December 2026."));
    result.appendChild(src);

    var act = el("div", "", "actions noprint");
    var print = el("button", "Print checklist", "btn alt"); print.type = "button";
    print.addEventListener("click", function () { window.print(); });
    var go = el("a", "Get matched with a store", "btn"); go.href = "#match";
    var edit = el("button", "Change my answers", "btn ghost"); edit.type = "button";
    edit.addEventListener("click", function () { document.getElementById("finder").hidden = false; result.hidden = true; match.hidden = true; show(0, true); });
    act.appendChild(go); act.appendChild(print); act.appendChild(edit);
    result.appendChild(act);

    document.getElementById("finder").hidden = true;
    result.hidden = false;
    match.hidden = false;
    result.focus();
  }

  var lead = document.getElementById("lead");
  var msg = document.getElementById("lead-msg");
  var send = document.getElementById("send");

  function say(cls, t) { msg.className = cls; msg.textContent = t; }

  lead.addEventListener("submit", function (e) {
    e.preventDefault();
    var e_ = lead.elements;
    var name = e_["name"].value.trim(), email = e_["email"].value.trim(), phone = e_["phone"].value.trim(), area = e_["area"].value.trim();
    function bad(field, t) { say("error", t); e_[field].focus(); }
    if (!name) { return bad("name", "Please enter your name."); }
    if (!email && !phone) { return bad("email", "Please give an email or a phone number."); }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { return bad("email", "Please check the email address."); }
    if (phone && phone.replace(/\D/g, "").length < 10) { return bad("phone", "Please enter a 10-digit phone number."); }
    if (!area) { return bad("area", "Please enter your city or ZIP."); }

    var fd = new FormData();
    fd.set("name", name);
    if (email) { fd.set("email", email); }
    if (phone) { fd.set("phone", phone); }
    fd.set("city_or_zip", area);
    if (summary) {
      Object.keys(LABELS).forEach(function (k) { fd.set(LABELS[k], text(k) || "None"); });
      fd.set("Suggested firmness", summary.firmness);
      fd.set("Suggested types", summary.types);
    }
    fd.set("site", location.hostname.replace(/^www\./, ""));
    fd.set("page", location.pathname.slice(0, 300));
    fd.set("_t", String(shown));
    fd.set("_subject", (/[?&]leadtest=1\b/.test(location.search) ? "[TEST] " : "") + "New mattress store request - mattresscolorado.com");
    fd.set("lead_device", window.innerWidth < 760 ? "phone" : "desktop");

    var done = "Thank you. We got your request. We pass it to a participating Colorado mattress store, or email you back ourselves with next steps.";
    if (e_["_honey"].value.trim()) { say("ok", done); return; }
    fd.set("_honey", "");
    send.disabled = true;
    say("", "Sending...");
    fetch(LEAD, { method: "POST", body: fd, headers: { "Accept": "application/json" }, credentials: "omit" })
      .then(function (r) {
        return r.json().then(function (j) { if (!r.ok || !j || !j.ok) { throw new Error("lead-server"); } });
      })
      .then(function () { say("ok", done); send.textContent = "Sent"; })
      .catch(function () {
        send.disabled = false;
        say("fail", "Sorry, that did not send. Please try again, or ");
        var body = "";
        fd.forEach(function (v, k) { if (!/^(_|lead_|site$|page$)/.test(k)) { body += k + ": " + v + "\n"; } });
        msg.appendChild(link("mailto:info@eyetoad.com?subject=" + encodeURIComponent("Mattress store request") + "&body=" + encodeURIComponent(body), "email your request to info@eyetoad.com"));
        msg.appendChild(document.createTextNode("."));
      });
  });

  show(0, false);
})();
