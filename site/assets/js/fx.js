/* Stelix Documentary — motion layer.
   Purely visual: it never touches content, data or the page's own scripts. */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;
  var hasIO = "IntersectionObserver" in window;

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }

  root.classList.add("fx-on");

  /* ---------- Ambient cursor light that takes the colour of the chapter you are in ---------- */
  var glow = doc.createElement("div");
  glow.className = "fx-glow";
  glow.setAttribute("aria-hidden", "true");
  doc.body.appendChild(glow);
  if (finePointer && !reduced) {
    var gx = innerWidth / 2, gy = innerHeight / 3, tx = gx, ty = gy, raf = 0;
    var loop = function () {
      gx += (tx - gx) * 0.12; gy += (ty - gy) * 0.12;
      glow.style.setProperty("--cx", gx.toFixed(1) + "px");
      glow.style.setProperty("--cy", gy.toFixed(1) + "px");
      raf = (Math.abs(tx - gx) + Math.abs(ty - gy) > 0.5) ? requestAnimationFrame(loop) : 0;
    };
    doc.addEventListener("pointermove", function (e) {
      tx = e.clientX; ty = e.clientY;
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
  } else {
    glow.style.display = "none";
  }
  if (hasIO) {
    var secIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var a = getComputedStyle(e.target).getPropertyValue("--a").trim();
        if (a) glow.style.setProperty("--a", a);
      });
    }, { rootMargin: "-40% 0px -40% 0px" });
    $$(".wrap > section").forEach(function (s) { secIO.observe(s); });
  }

  /* ---------- Card spotlight + section-wide pointer vars ---------- */
  var CARD = ".panel,.method,.tcard,.stat,.gap-card,.hub-card,.arch-card,.tl-item,.def-card,.law-card,.claim-box,.cand,.step";
  $$(CARD).forEach(function (c) { c.classList.add("fx-card"); });
  doc.addEventListener("pointermove", function (e) {
    var t = e.target && e.target.closest ? e.target.closest(CARD) : null;
    if (t) {
      var r = t.getBoundingClientRect();
      t.style.setProperty("--mx", (e.clientX - r.left) + "px");
      t.style.setProperty("--my", (e.clientY - r.top) + "px");
    }
    var f = $("#forensic2023");
    if (f && e.target && f.contains(e.target)) {
      var fr = f.getBoundingClientRect();
      f.style.setProperty("--sx", (e.clientX - fr.left) + "px");
      f.style.setProperty("--sy", (e.clientY - fr.top) + "px");
    }
  }, { passive: true });

  /* ---------- 3D tilt on the candidate and hub cards ---------- */
  if (finePointer && !reduced) {
    $$(".cand,.hub-card").forEach(function (el) {
      var pending = 0, ev;
      el.addEventListener("pointermove", function (e) {
        ev = e;
        if (pending) return;
        pending = requestAnimationFrame(function () {
          pending = 0;
          var r = el.getBoundingClientRect();
          var px = (ev.clientX - r.left) / r.width - 0.5, py = (ev.clientY - r.top) / r.height - 0.5;
          el.style.transition = "transform .08s linear, border-color .3s, box-shadow .4s";
          el.style.transform = "perspective(900px) rotateY(" + (px * 7).toFixed(2) + "deg) rotateX(" + (-py * 7).toFixed(2) + "deg) translateZ(0)";
        });
      });
      el.addEventListener("pointerleave", function () {
        el.style.transition = "transform .6s cubic-bezier(.2,.8,.2,1), border-color .3s, box-shadow .4s";
        el.style.transform = "";
      });
    });
  }

  /* ---------- Scroll-in choreography ---------- */
  var REV = ".sec-head,.panel,.method,.tcard,.stat,.gap-card,.hub-card,.arch-card,.tl-item,.def-card,.law-card,.claim-box,.cand,.step,.cat-item,.move,.dstep,.reader-step,.feature,.verdict,.bigquote,.doc-hero,.gap,.pb-arith,.pb-dates div,.rcol,.chain-detail,.reader-card,.feed a,.table-wrap,.callout,.callout-red,details";
  if (hasIO && !reduced) {
    var els = $$(REV).filter(function (el) { return !el.closest("#adminOv,.admin-ov"); });
    els.forEach(function (el) {
      var sibs = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.setProperty("--d", (Math.min(sibs, 7) * 0.07).toFixed(2) + "s");
      el.classList.add("fx-r");
    });
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var t = e.target;
        rio.unobserve(t);
        t.classList.add("fx-in");
        setTimeout(function () { t.classList.remove("fx-r", "fx-in"); t.style.removeProperty("--d"); }, 1900);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    els.forEach(function (el) { rio.observe(el); });
  }

  /* ---------- Bars fill when they scroll into view ---------- */
  if (hasIO && !reduced) {
    var bars = $$(".bar-fill");
    bars.forEach(function (b) { b.dataset.w = b.style.width; b.style.width = "0%"; });
    var bio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        bio.unobserve(e.target);
        e.target.style.width = e.target.dataset.w;
      });
    }, { threshold: 0.4 });
    bars.forEach(function (b) { bio.observe(b); });
  }

  /* ---------- Hero: scroll cue, ticker, constellation canvas, parallax ---------- */
  var hero = $(".hero");
  if (hero) {
    var cue = doc.createElement("a");
    cue.className = "fx-cue"; cue.href = "#investigation"; cue.setAttribute("aria-label", "Scroll to the investigation");
    hero.appendChild(cue);

    var items = [
      ["2027 PRESIDENTIAL", "SAT 16 JAN 2027"],
      ["GOVERNORSHIP", "SAT 6 FEB 2027"],
      ["18", "PRESIDENTIAL TICKETS"],
      ["73%", "OF RESULTS ON IREV AT DECLARATION, 2023"],
      ["9,403", "POLLING UNITS NEVER UPLOADED"],
      ["154", "DOCUMENTED INCIDENTS, 30 STATES + FCT"],
      ["31%", "OF SAMPLED EC8As FULLY CORRECT"],
      ["FORM EC8A", "RECORD YOUR POLLING UNIT"]
    ];
    var tick = doc.createElement("div");
    tick.className = "fx-ticker"; tick.setAttribute("aria-hidden", "true");
    var track = doc.createElement("div");
    track.className = "fx-ticker-track";
    var html = items.map(function (i) { return "<span><b>" + i[0] + "</b>" + i[1] + "</span>"; }).join("");
    track.innerHTML = html + html;
    tick.appendChild(track);
    hero.parentNode.insertBefore(tick, hero.nextSibling);

    if (!reduced) {
      var cv = doc.createElement("canvas");
      cv.className = "fx-canvas"; cv.setAttribute("aria-hidden", "true");
      hero.insertBefore(cv, hero.firstChild.nextSibling);
      var ctx = cv.getContext("2d"), W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, 2), pts = [], visible = true, mouse = { x: -999, y: -999 };
      var size = function () {
        var r = hero.getBoundingClientRect();
        W = r.width; H = r.height;
        cv.width = W * dpr; cv.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        var n = Math.round(Math.min(90, Math.max(30, W * H / 14000)));
        pts = [];
        for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35, r: Math.random() * 1.6 + 0.6, g: Math.random() < 0.18 });
      };
      var draw = function () {
        if (visible) {
          ctx.clearRect(0, 0, W, H);
          for (var i = 0; i < pts.length; i++) {
            var p = pts[i];
            p.x += p.vx; p.y += p.vy;
            if (p.x < 0 || p.x > W) p.vx *= -1;
            if (p.y < 0 || p.y > H) p.vy *= -1;
            var dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
            if (d2 < 14400) { var f = (1 - Math.sqrt(d2) / 120) * 1.6; p.x += dx / 60 * f; p.y += dy / 60 * f; }
            for (var j = i + 1; j < pts.length; j++) {
              var q = pts[j], ax = p.x - q.x, ay = p.y - q.y, dd = ax * ax + ay * ay;
              if (dd < 15000) {
                ctx.strokeStyle = "rgba(242,193,78," + (0.2 * (1 - dd / 15000)).toFixed(3) + ")";
                ctx.lineWidth = 0.7;
                ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
              }
            }
            ctx.fillStyle = p.g ? "rgba(75,227,160,.95)" : "rgba(255,226,150,.85)";
            ctx.shadowColor = p.g ? "#4BE3A0" : "#F2C14E"; ctx.shadowBlur = 8;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
          }
          ctx.shadowBlur = 0;
        }
        requestAnimationFrame(draw);
      };
      size();
      var rt; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(size, 150); });
      hero.addEventListener("pointermove", function (e) { var r = hero.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; }, { passive: true });
      hero.addEventListener("pointerleave", function () { mouse.x = mouse.y = -999; });
      if (hasIO) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(hero);
      requestAnimationFrame(draw);

      var bg = $(".hero-bg", hero), logo = $(".hero-logo", hero);
      var ticking = false;
      addEventListener("scroll", function () {
        if (ticking) return; ticking = true;
        requestAnimationFrame(function () {
          ticking = false;
          var y = Math.min(scrollY, 900);
          if (bg && y < 900) bg.style.translate = "0 " + (y * 0.18).toFixed(1) + "px";
          if (logo) logo.style.translate = "0 " + (y * -0.06).toFixed(1) + "px";
        });
      }, { passive: true });
    }
  }

  /* ---------- Nav: tuck away while reading down, return on scroll up ---------- */
  var bar = $(".topbar"), last = scrollY;
  if (bar) {
    addEventListener("scroll", function () {
      var y = scrollY, open = doc.body.style.overflow === "hidden";
      bar.classList.toggle("fx-hide", !open && y > last + 4 && y > 520);
      if (y < last - 4 || y < 520) bar.classList.remove("fx-hide");
      last = y;
    }, { passive: true });
  }
})();
