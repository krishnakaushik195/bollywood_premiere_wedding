(function () {
  "use strict";

  document.documentElement.classList.add("js");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- Confetti: gold stars, pink ribbons ---------- */
  var cv = $("confetti"), ctx = cv.getContext("2d"), bits = [], running = false;
  var COLORS = ["#f5c84c", "#ff2e7e", "#ffffff", "#ffe08a", "#a3121f"];
  function size() { cv.width = innerWidth; cv.height = innerHeight; }
  size(); addEventListener("resize", size);
  function star(r) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) { var a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * .45 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill();
  }
  function confetti(n, x, y) {
    if (reduceMotion) return;
    for (var i = 0; i < n; i++) {
      var burst = x !== undefined;
      bits.push({ x: burst ? x : Math.random() * cv.width, y: burst ? y : -20, vx: (Math.random() - .5) * (burst ? 10 : 2.4),
        vy: burst ? -Math.random() * 9 - 3 : Math.random() * 1.5 + 1.4, s: Math.random() * 7 + 5, r: Math.random() * 6, vr: (Math.random() - .5) * .2,
        star: Math.random() < .45, c: COLORS[(Math.random() * COLORS.length) | 0] });
    }
    if (!running) { running = true; requestAnimationFrame(draw); }
  }
  function draw() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    for (var i = bits.length - 1; i >= 0; i--) {
      var p = bits[i];
      p.vy += .13; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      if (p.y > cv.height + 30) { bits.splice(i, 1); continue; }
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
      if (p.star) star(p.s * .8); else ctx.fillRect(-p.s / 2, -p.s / 5, p.s, p.s / 2.5);
      ctx.restore();
    }
    if (bits.length) requestAnimationFrame(draw); else { running = false; ctx.clearRect(0, 0, cv.width, cv.height); }
  }

  /* ---------- Intro: film leader, then certificate ---------- */
  var intro = $("leader"), opened = false, leaderTimer = null;
  var behind = document.querySelectorAll(".site-header, main, .site-footer");
  function setInert(on) { behind.forEach(function (el) { el.inert = on; }); }
  function showCert() { if (leaderTimer) { clearTimeout(leaderTimer); leaderTimer = null; } intro.classList.add("is-cert"); $("startShow").focus(); }
  function runLeader(n) {
    $("leaderNum").textContent = n;
    var sweep = $("leaderSweep"), t0 = performance.now(), dur = 650;
    (function f(now) {
      if (intro.classList.contains("is-cert")) return;
      var p = Math.min(1, (now - t0) / dur), a = p * 2 * Math.PI - Math.PI / 2;
      var x = 100 + 88 * Math.cos(a), y = 100 + 88 * Math.sin(a);
      sweep.setAttribute("d", "M100 100 L100 12 A88 88 0 " + (p > .5 ? 1 : 0) + " 1 " + x.toFixed(1) + " " + y.toFixed(1) + " Z");
      if (p < 1) requestAnimationFrame(f);
    })(t0);
    leaderTimer = setTimeout(function () { if (n > 1) runLeader(n - 1); else showCert(); }, 700);
  }
  function openIntro() {
    if (opened) return;
    opened = true;
    showCert();
    intro.classList.add("is-open");
    document.body.classList.remove("is-locked");
    setInert(false);
    setTimeout(function () {
      intro.classList.add("is-gone");
      intro.dispatchEvent(new Event("intro:gone"));
      confetti(120);
    }, reduceMotion ? 0 : 750);
  }
  $("startShow").addEventListener("click", openIntro);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") openIntro(); });
  if (location.hash) {
    intro.classList.add("is-open", "is-gone", "is-cert");
    document.body.classList.remove("is-locked");
    opened = true;
  } else {
    setInert(true);
    if (reduceMotion) showCert(); else runLeader(5);
    setTimeout(openIntro, 10000);
  }
  function afterIntro(fn) {
    if (intro.classList.contains("is-gone")) fn();
    else intro.addEventListener("intro:gone", fn, { once: true });
  }
  function onView(el, fn, threshold) {
    if (!("IntersectionObserver" in window)) { fn(); return; }
    var o = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold: threshold || 0.35 });
    o.observe(el);
  }

  /* ---------- Reveal ---------- */
  var reveals = document.querySelectorAll(".scene, .costume, .look, .strip .photo, .review, .ticket, .board__col, .card-paper, .callsheet");
  reveals.forEach(function (el) { el.classList.add("reveal"); });
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    reveals.forEach(function (el, i) { el.style.transitionDelay = (i % 3) * .1 + "s"; io.observe(el); });
  } else reveals.forEach(function (el) { el.classList.add("is-visible"); });

  /* ---------- Countdown to zero ---------- */
  var cd = { d: $("cdDays"), h: $("cdHours"), m: $("cdMins"), s: $("cdSecs") };
  function pad(n, l) { n = String(n); while (n.length < l) n = "0" + n; return n; }
  function show(t) {
    var s = Math.max(0, Math.round(t));
    cd.d.textContent = pad(Math.floor(s / 86400), 3); cd.h.textContent = pad(Math.floor((s % 86400) / 3600), 2);
    cd.m.textContent = pad(Math.floor((s % 3600) / 60), 2); cd.s.textContent = pad(s % 60, 2);
  }
  function finish() { show(0); $("cdDone").classList.add("is-shown"); }
  function runCountdown() {
    if (reduceMotion) { finish(); return; }
    var start = 4 * 365 * 86400 / 60 + 7 * 3600 + 33, dur = 2400, t0 = performance.now();
    (function frame(now) {
      var p = Math.min(1, (now - t0) / dur);
      show(start * Math.pow(1 - p, 3));
      if (p < 1) requestAnimationFrame(frame);
      else { finish(); var r = $("countdown").getBoundingClientRect(); confetti(70, r.left + r.width / 2, r.top); }
    })(t0);
  }
  show(0);
  afterIntro(function () { onView($("countdown"), runCountdown, 0.6); });

  /* ---------- Trailer ---------- */
  var TRAILER = [
    "In a city of dreamers…",
    "…one mutual friend had a plan.<small>“He thinks you're really cute.”</small>",
    "She said: “That director dude?”<small>Then she followed him back.</small>",
    "One birthday party. One “swayamvar”.<small>He said her name.</small>",
    "Three months of “friendship”.<small>(Opinions differ.)</small>",
    "One allergy attack. One ring. One Jack Johnson song.",
    "A party at the top of St. Regis. Maggi at 3 am.",
    "A wedding in the garden downstairs.",
    "<span class=\"is-title\">Four Years Later</span><small>Now showing</small>"
  ];
  var card = $("screenCard"), tI = -1, tTimer = null, playing = false, SLIDE = 2600;
  function renderCard(i) {
    card.classList.add("is-out");
    setTimeout(function () {
      var html = TRAILER[i], isTitle = html.indexOf("is-title") > -1;
      card.innerHTML = '<p class="screen__line' + (isTitle ? " is-title" : "") + '">' + html.replace('<span class="is-title">', "").replace("</span>", "") + "</p>";
      card.classList.remove("is-out");
    }, reduceMotion ? 0 : 350);
    $("playBar").style.width = ((i + 1) / TRAILER.length * 100) + "%";
    var secs = Math.round((i + 1) * SLIDE / 1000);
    $("playTime").textContent = "0:" + pad(secs, 2);
  }
  function stepTrailer() {
    tI++;
    if (tI >= TRAILER.length) { stopTrailer(true); return; }
    renderCard(tI);
    if (tI === TRAILER.length - 1) { var r = $("screen").getBoundingClientRect(); setTimeout(function () { confetti(60, r.left + r.width / 2, r.top + r.height / 2); }, 400); }
    tTimer = setTimeout(stepTrailer, SLIDE);
  }
  function stopTrailer(ended) {
    playing = false; clearTimeout(tTimer);
    $("playBtn").textContent = ended ? "↺" : "▶";
    $("playBtn").setAttribute("aria-label", ended ? "Replay trailer" : "Play trailer");
    if (ended) tI = -1;
  }
  $("playBtn").addEventListener("click", function () {
    if (playing) { stopTrailer(false); return; }
    playing = true; this.textContent = "❚❚"; this.setAttribute("aria-label", "Pause trailer");
    stepTrailer();
  });

  /* ---------- Act I ---------- */
  $("followBtn").addEventListener("click", function () {
    var on = this.getAttribute("aria-pressed") !== "true";
    this.setAttribute("aria-pressed", on);
    this.textContent = on ? "Following" : "Follow back";
    $("followThought").textContent = on ? "Her: “That director dude? I've heard of him.” …and she followed him back." : "";
  });
  $("nameBtn").addEventListener("click", function () {
    var b = $("nameBubble");
    b.textContent = "“Akansha.”";
    b.classList.remove("is-on"); void b.offsetWidth; b.classList.add("is-on");
    var r = b.getBoundingClientRect(); confetti(30, r.left + 30, r.top);
  });
  var CUTS = {
    theatrical: "<b>[Her version]</b> Over the next three months, the pair became fast friends.<span class=\"sub\">— That's how Akansha saw it.</span>",
    director: "<b>[His version]</b> “There's a misconception there.”<span class=\"sub\">“I thought we were well beyond friends.” — Sharan</span>"
  };
  var cutBtns = document.querySelectorAll(".cut button");
  function setCut(c) { cutBtns.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.cut === c); }); $("cutPanel").innerHTML = CUTS[c]; }
  cutBtns.forEach(function (b) { b.addEventListener("click", function () { setCut(b.dataset.cut); }); });
  setCut("theatrical");

  /* ---------- Act II: the proposal ---------- */
  var room = $("room"), proposed = false, sneezes = 0;
  $("lightBtn").addEventListener("click", function () {
    if (proposed) {
      room.classList.remove("is-dark", "is-ring"); proposed = false;
      this.textContent = "Switch off the light";
      $("roomLine").innerHTML = "She, from under the blanket: <q>Switch off the light, switch off the light!</q>";
      return;
    }
    proposed = true;
    room.classList.add("is-dark");
    $("roomLine").textContent = "Instead, he puts on “Angel” by Jack Johnson and sits beside her…";
    var btn = this;
    setTimeout(function () {
      room.classList.add("is-ring");
      $("roomLine").innerHTML = "…with a ring. She looks up: <q>Trust you to do this when I'm having an allergy attack.</q>";
      btn.textContent = "↺ Replay";
      var r = $("ring").getBoundingClientRect(); confetti(70, r.left + r.width / 2, r.top);
    }, reduceMotion ? 0 : 1200);
  });
  $("sneezeBtn").addEventListener("click", function () {
    sneezes++;
    room.classList.remove("is-sneeze"); void room.offsetWidth; room.classList.add("is-sneeze");
    this.textContent = "🤧 Sneeze (" + sneezes + ")";
  });

  /* ---------- Act III: 3 am clock ---------- */
  var ticks = $("ticks");
  for (var k = 0; k < 12; k++) {
    var a = k * Math.PI / 6, l = document.createElementNS("http://www.w3.org/2000/svg", "line");
    l.setAttribute("x1", 100 + 78 * Math.sin(a)); l.setAttribute("y1", 100 - 78 * Math.cos(a));
    l.setAttribute("x2", 100 + 88 * Math.sin(a)); l.setAttribute("y2", 100 - 88 * Math.cos(a));
    ticks.appendChild(l);
  }
  var hourH = $("hourHand"), minH = $("minHand"), served = false;
  hourH.style.transform = "rotate(330deg)"; minH.style.transform = "rotate(0deg)";
  $("supperBtn").addEventListener("click", function () {
    var order = $("order");
    if (served) {
      served = false; order.classList.remove("is-served");
      hourH.style.transform = "rotate(330deg)"; minH.style.transform = "rotate(0deg)";
      $("clockTime").textContent = "11:00 pm"; this.textContent = "Fast-forward to 3 am";
      return;
    }
    served = true;
    hourH.style.transform = "rotate(450deg)"; minH.style.transform = "rotate(1440deg)";
    var btn = this, times = ["12:00 am", "1:00 am", "2:00 am", "3:00 am"], i = 0;
    var iv = setInterval(function () { $("clockTime").textContent = times[i++]; if (i >= times.length) clearInterval(iv); }, reduceMotion ? 0 : 500);
    setTimeout(function () {
      order.classList.add("is-served");
      btn.textContent = "↺ Back to the dance floor";
      var r = order.getBoundingClientRect(); confetti(50, r.left + r.width / 2, r.top);
    }, reduceMotion ? 0 : 2000);
  });

  /* ---------- Act IV: call sheet ---------- */
  var shotBoxes = document.querySelectorAll("#shots input");
  function updateShots() {
    var n = [].filter.call(shotBoxes, function (b) { return b.checked; }).length;
    $("shotsDone").textContent = n === shotBoxes.length ? "7 / 7 — that's a wrap! 🎬" : n + " / 7 shots in the can";
    return n;
  }
  shotBoxes.forEach(function (b) {
    b.addEventListener("change", function () {
      if (updateShots() === shotBoxes.length) { var r = $("shots").getBoundingClientRect(); confetti(70, r.left + r.width / 2, r.top); }
    });
  });
  $("wrapBtn").addEventListener("click", function () {
    var all = updateShots() === shotBoxes.length;
    shotBoxes.forEach(function (b) { b.checked = !all; });
    this.textContent = all ? "🎬 It's a wrap — tick all" : "↺ Reset the call sheet";
    if (updateShots() === shotBoxes.length) { var r = $("shots").getBoundingClientRect(); confetti(70, r.left + r.width / 2, r.top); }
  });

  /* ---------- Vows ---------- */
  $("vowInput").addEventListener("input", function () {
    var v = this.value.trim();
    $("vowOut").textContent = v ? "“" + v + "”" : "";
  });

  /* ---------- Signature pad ---------- */
  var pad2 = $("signPad"), pctx = pad2.getContext("2d"), drawing = false, signed = false;
  pctx.lineWidth = 3; pctx.lineCap = "round"; pctx.lineJoin = "round"; pctx.strokeStyle = "#1d1114";
  function pos(e) { var r = pad2.getBoundingClientRect(); return [(e.clientX - r.left) * pad2.width / r.width, (e.clientY - r.top) * pad2.height / r.height]; }
  pad2.addEventListener("pointerdown", function (e) { drawing = true; signed = true; pad2.setPointerCapture(e.pointerId); var p = pos(e); pctx.beginPath(); pctx.moveTo(p[0], p[1]); });
  pad2.addEventListener("pointermove", function (e) { if (!drawing) return; var p = pos(e); pctx.lineTo(p[0], p[1]); pctx.stroke(); });
  ["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) { pad2.addEventListener(ev, function () { drawing = false; }); });
  $("signClear").addEventListener("click", function () { pctx.clearRect(0, 0, pad2.width, pad2.height); signed = false; $("signMsg").textContent = ""; });
  $("signDone").addEventListener("click", function () {
    if (!signed) {
      pctx.font = "600 54px Caveat, cursive"; pctx.fillStyle = "#7a0f1c";
      pctx.fillText("A very happy guest", 24, 96); signed = true;
    }
    $("signMsg").textContent = "Signed and witnessed. ✍️";
    var r = pad2.getBoundingClientRect(); confetti(30, r.left + r.width / 2, r.top);
  });

  /* ---------- Champagne toast ---------- */
  var toasts = 0;
  $("toastBtn").addEventListener("click", function () {
    toasts++;
    var g = $("glasses"); g.classList.remove("is-clink"); void g.offsetWidth; g.classList.add("is-clink");
    $("toastCount").textContent = toasts + (toasts === 1 ? " toast raised" : " toasts raised") + " · cheers!";
    var r = g.getBoundingClientRect(); confetti(25, r.left + r.width / 2, r.top);
  });

  /* ---------- High-five ---------- */
  var WINS = ["Vendor meeting: handled.", "Family opinions: navigated.", "Endless logistics: sorted.", "Sneaky strategy session: complete.", "“We really handled that well.”", "Now, they can handle just about anything."];
  var wins = 0;
  $("hi5Btn").addEventListener("click", function () {
    var w = WINS[wins % WINS.length]; wins++;
    this.classList.remove("is-hit"); void this.offsetWidth; this.classList.add("is-hit");
    $("hi5Line").textContent = w + " ✋";
    $("hi5Count").textContent = wins + (wins === 1 ? " victory" : " victories");
    if (wins % WINS.length === 0) { var r = this.getBoundingClientRect(); confetti(50, r.left + r.width / 2, r.top); }
  });

  /* ---------- Tickets ---------- */
  document.querySelectorAll(".ticket__stub").forEach(function (s) {
    s.addEventListener("click", function () {
      var on = s.getAttribute("aria-pressed") !== "true";
      s.setAttribute("aria-pressed", on);
      s.closest(".ticket").classList.toggle("is-torn", on);
      if (on) { var r = s.getBoundingClientRect(); confetti(40, r.left, r.top + r.height / 2); }
    });
  });

  /* ---------- Seat booking ---------- */
  var ROWS = "ABCDEFGH", seatsEl = $("seats"), chosen = null;
  var COUPLE = ["D5", "D6"];
  function isTaken(r, c) { return ((r * 7 + c * 3) % 5 === 0) || (r === 0 && c > 7); }
  for (var r = 0; r < ROWS.length; r++) {
    var lab = document.createElement("span"); lab.className = "row-l"; lab.textContent = ROWS[r]; seatsEl.appendChild(lab);
    for (var c = 1; c <= 10; c++) {
      var id = ROWS[r] + c, b = document.createElement("button");
      b.type = "button"; b.className = "seat"; b.textContent = id; b.dataset.seat = id;
      if (COUPLE.indexOf(id) > -1) { b.classList.add("is-couple"); b.disabled = true; b.setAttribute("aria-label", "Seat " + id + ", reserved for the couple"); }
      else if (isTaken(r, c)) { b.disabled = true; b.setAttribute("aria-label", "Seat " + id + ", taken"); }
      else { b.setAttribute("aria-label", "Seat " + id); b.setAttribute("aria-pressed", "false"); }
      seatsEl.appendChild(b);
    }
  }
  seatsEl.addEventListener("click", function (e) {
    var b = e.target.closest(".seat"); if (!b || b.disabled) return;
    seatsEl.querySelectorAll(".seat[aria-pressed=true]").forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
    b.setAttribute("aria-pressed", "true"); chosen = b.dataset.seat;
    $("seatPick").textContent = "Seat: " + chosen + (chosen.charAt(0) === "D" ? " — right next to the couple's row" : "");
    $("seatError").textContent = "";
  });

  /* ---------- RSVP ---------- */
  var form = $("rsvpForm"), et = $("rsvpThanks");
  function setError(input, errEl, msg) {
    errEl.textContent = msg;
    if (msg) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
    return !msg;
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("name"), email = $("email");
    var okN = setError(name, $("nameError"), name.value.trim() ? "" : "Please enter your full name.");
    var okE = setError(email, $("emailError"), /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? "" : "Please enter a valid email address.");
    if (!okN) { name.focus(); return; }
    if (!okE) { email.focus(); return; }
    if (!chosen) { $("seatError").textContent = "Pick a seat in the hall first."; seatsEl.querySelector(".seat:not(:disabled)").focus(); return; }
    var shows = [].slice.call(form.querySelectorAll("input[name=shows]:checked")).map(function (i) { return i.value; });
    $("etName").textContent = name.value.trim();
    $("etSeat").textContent = chosen;
    $("etShows").textContent = shows.length ? shows.join(" · ") : "None — just here for the trailer";
    $("etMsg").textContent = shows.indexOf("3 am Maggi") > -1 ? "Popcorn is on us. Maggi is at 3 am sharp." : "Enjoy the show.";
    form.hidden = true; et.hidden = false; et.focus();
    confetti(110);
  });
  $("rsvpAgain").addEventListener("click", function () { et.hidden = true; form.hidden = false; $("name").focus(); });
})();
