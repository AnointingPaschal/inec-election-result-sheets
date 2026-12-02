/* Stelix Documentary — small motion layer (visual only, never touches content). */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasIO = "IntersectionObserver" in window;
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }

  root.classList.add("fx-on");

  /* Scroll-in: blocks rise into place, staggered by position in their row */
  var REV = ".sec-head,.panel,.method,.tcard,.stat,.gap-card,.hub-card,.arch-card,.tl-item,.def-card,.law-card,.claim-box,.cand,.step,.cat-item,.move,.dstep,.reader-step,.feature,.verdict,.bigquote,.doc-hero,.gap,.pb-arith,.rcol,.chain-detail,.reader-card,.feed a,.table-wrap,.callout,.callout-red,details";
  if (hasIO && !reduced) {
    var els = $$(REV).filter(function (el) { return !el.closest("#adminOv,.admin-ov"); });
    els.forEach(function (el) {
      var i = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.setProperty("--d", (Math.min(i, 6) * 0.07).toFixed(2) + "s");
      el.classList.add("fx-r");
    });
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var t = e.target;
        rio.unobserve(t);
        t.classList.add("fx-in");
        setTimeout(function () { t.classList.remove("fx-r", "fx-in"); t.style.removeProperty("--d"); }, 1500);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    els.forEach(function (el) { rio.observe(el); });

    /* Photographs wipe in from the left */
    var imgs = $$(".doc-hero img,.feature figure img,figure.inline img");
    imgs.forEach(function (im) { im.classList.add("fx-wipe"); });
    var wio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        wio.unobserve(e.target);
        e.target.classList.add("fx-wiped");
      });
    }, { threshold: 0.15 });
    imgs.forEach(function (im) { wio.observe(im); });

    /* Chart bars grow when they come into view */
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

  /* Hero: date sticker, ticker of key figures, gentle photo drift */
  var hero = $(".hero");
  if (hero) {
    var st = doc.createElement("div");
    st.className = "fx-sticker"; st.setAttribute("aria-hidden", "true");
    st.innerHTML = "Election day<b>16</b>January 2027";
    hero.appendChild(st);

    var items = [
      ["2027 Presidential", "Sat 16 Jan 2027"],
      ["Governorship", "Sat 6 Feb 2027"],
      ["18", "presidential tickets"],
      ["73%", "of results on IReV at declaration, 2023"],
      ["9,403", "polling units never uploaded"],
      ["154", "documented incidents, 30 states + FCT"],
      ["31%", "of sampled EC8As fully correct"],
      ["Form EC8A", "record your polling unit"]
    ];
    var tick = doc.createElement("div");
    tick.className = "fx-ticker"; tick.setAttribute("aria-hidden", "true");
    var track = doc.createElement("div");
    track.className = "fx-ticker-track";
    var html = items.map(function (i) { return "<span><b>" + i[0] + "</b>" + i[1] + "</span>"; }).join("");
    track.innerHTML = html + html;
    tick.appendChild(track);
    hero.parentNode.insertBefore(tick, hero.nextSibling);

    var bg = $(".hero-bg", hero);
    if (bg && !reduced && matchMedia("(min-width:1021px)").matches) {
      var busy = false;
      addEventListener("scroll", function () {
        if (busy) return; busy = true;
        requestAnimationFrame(function () {
          busy = false;
          if (scrollY < 900) bg.style.objectPosition = "50% " + (50 + scrollY * 0.03).toFixed(1) + "%";
        });
      }, { passive: true });
    }
  }
})();
