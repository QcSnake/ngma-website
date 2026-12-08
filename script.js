/* NGMA LTD website.
   Theme toggle, mobile menu, copy e-mail, contact form, and the
   typing headline on hemsidor.html. Everything here is enhancement:
   every page is complete and readable without JavaScript. */

(function () {
  "use strict";

  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- theme ---------- */

  var temaBtn = document.getElementById("tema");

  function setTema(v) {
    root.dataset.theme = v;
    if (temaBtn) temaBtn.setAttribute("aria-pressed", v === "dark" ? "true" : "false");
    try { localStorage.setItem("tema", v); } catch (e) {}
  }

  if (temaBtn) {
    temaBtn.setAttribute("aria-pressed", root.dataset.theme === "dark" ? "true" : "false");
    temaBtn.addEventListener("click", function () {
      setTema(root.dataset.theme === "dark" ? "light" : "dark");
    });
  }

  /* ---------- shared header and mobile menu ---------- */

  var top = document.querySelector(".top");
  var toggle = document.querySelector(".nav__toggle");
  var list = document.getElementById("meny");
  var mobile = window.matchMedia("(max-width: 880px)");
  var lockedY = 0;
  var returnTo = null;
  var background = [];

  function isOpen() { return top && top.classList.contains("is-open"); }

  function setOpen(open, returnFocus) {
    if (!top || !toggle || open === isOpen()) return;
    if (open) {
      lockedY = window.scrollY;
      returnTo = document.activeElement;
      background = [].filter.call(document.body.children, function (el) {
        return el !== top && el.tagName !== "SCRIPT" && !el.inert;
      });
      background.forEach(function (el) { el.inert = true; });
      document.body.style.top = "-" + lockedY + "px";
      root.classList.add("menu-open");
      top.setAttribute("role", "dialog");
      top.setAttribute("aria-modal", "true");
      top.setAttribute("aria-label", "Main menu");
    }
    top.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.querySelector(".nav__toggle-label").textContent = open ? "Close" : "Menu";
    if (open) {
      list.querySelector("a").focus();
    } else {
      root.classList.remove("menu-open");
      document.body.style.top = "";
      background.forEach(function (el) { el.inert = false; });
      top.removeAttribute("role");
      top.removeAttribute("aria-modal");
      top.removeAttribute("aria-label");
      window.scrollTo({ top: lockedY, behavior: "instant" });
      if (returnFocus && returnTo && returnTo.isConnected) returnTo.focus({ preventScroll: true });
    }
  }

  if (top && toggle && list) {
    toggle.addEventListener("click", function () { setOpen(!isOpen(), false); });

    top.addEventListener("click", function (e) {
      var link = e.target.closest("a");
      if (!link || !isOpen()) return;
      setOpen(false, true);
      /* Move focus to a same-page destination rather than a hidden menu link. */
      var url = new URL(link.href, window.location.href);
      if (url.pathname === window.location.pathname && url.hash) {
        var target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
        if (target) {
          target.setAttribute("tabindex", "-1");
          target.focus({ preventScroll: true });
          target.addEventListener("blur", function () { target.removeAttribute("tabindex"); }, { once: true });
        }
      }
    });

    document.addEventListener("keydown", function (e) {
      if (!isOpen()) return;
      if (e.key === "Escape") { e.preventDefault(); setOpen(false, true); return; }
      if (e.key !== "Tab") return;
      var items = [].filter.call(top.querySelectorAll("a[href],button"), function (el) {
        return el.getClientRects().length && getComputedStyle(el).visibility !== "hidden";
      });
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });

    window.addEventListener("resize", function () {
      if (!mobile.matches && isOpen()) { setOpen(false, false); temaBtn.focus(); }
    }, { passive: true });

    var scrollPending = false;
    function updateHeader() {
      if (!isOpen()) top.classList.toggle("is-scrolled", window.scrollY > 32);
      scrollPending = false;
    }
    updateHeader();
    window.addEventListener("scroll", function () {
      if (!scrollPending) { scrollPending = true; window.requestAnimationFrame(updateHeader); }
    }, { passive: true });
    window.addEventListener("pagehide", function () { if (isOpen()) setOpen(false, false); });
  }

  /* ---------- copy e-mail ----------
     The address is always a normal mailto link. A separate button
     next to it copies the address, for visitors without a mail app. */

  function legacyCopy(text) {
    try {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.className = "sr-only";
      document.body.appendChild(area);
      area.select();
      var ok = document.execCommand("copy");
      area.remove();
      return ok;
    } catch (err) {
      return false;
    }
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }

  [].forEach.call(document.querySelectorAll("[data-copy]"), function (btn) {
    btn.hidden = false;
    var original = btn.textContent;
    var timer = null;
    btn.addEventListener("click", function () {
      copyText(btn.getAttribute("data-copy")).then(function (ok) {
        btn.textContent = ok ? "Copied" : "Could not copy";
        var live = document.getElementById("copy-status");
        if (!live) {
          live = document.createElement("p");
          live.id = "copy-status";
          live.className = "sr-only";
          live.setAttribute("aria-live", "polite");
          document.body.appendChild(live);
        }
        live.textContent = ok ? "Email address copied" : "Could not copy the email address";
        window.clearTimeout(timer);
        timer = window.setTimeout(function () { btn.textContent = original; }, 2200);
      });
    });
  });

  /* ---------- startsidan: stor e-postadress, klick kopierar ----------
     Länken är en vanlig mailto utan JavaScript. Med JavaScript kopieras
     adressen vid klick, och misslyckas det öppnas mejlprogrammet. */

  [].forEach.call(document.querySelectorAll("[data-copy-link]"), function (link) {
    var tip = link.querySelector(".hm-mail__tip");
    var original = tip ? tip.textContent : "";
    var timer = null;
    link.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      copyText(link.getAttribute("data-copy-link")).then(function (ok) {
        if (!ok) { window.location.href = link.getAttribute("href"); return; }
        if (tip) tip.textContent = "Copied";
        link.classList.add("is-copied");
        var live = document.getElementById("copy-status");
        if (!live) {
          live = document.createElement("p");
          live.id = "copy-status";
          live.className = "sr-only";
          live.setAttribute("aria-live", "polite");
          document.body.appendChild(live);
        }
        live.textContent = "Email address copied";
        window.clearTimeout(timer);
        timer = window.setTimeout(function () {
          if (tip) tip.textContent = original;
          link.classList.remove("is-copied");
        }, 2200);
      });
    });
  });

  /* ---------- home page: local time in Mogadishu ---------- */

  var clocks = document.querySelectorAll("[data-clock]");
  if (clocks.length && window.Intl && Intl.DateTimeFormat) {
    var fmt = null;
    try {
      fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Mogadishu", hour: "2-digit", minute: "2-digit", hour12: false });
    } catch (err) {}
    if (fmt) {
      var tick = function () {
        var now = new Date();
        var text = fmt.format(now);
        [].forEach.call(clocks, function (c) {
          c.textContent = text;
          c.setAttribute("datetime", text);
        });
        window.setTimeout(tick, 60000 - (now.getSeconds() * 1000 + now.getMilliseconds()) + 50);
      };
      tick();
    }
  }

  /* ---------- startsidan: reveal on scroll and hero settle ----------
     Both are enhancement. Without JavaScript, or with reduced motion,
     everything is simply visible and still. */

  if (!reduce) {
    var rise = document.querySelectorAll(".hm-rise");
    if (rise.length && "IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
      [].forEach.call(rise, function (el) { io.observe(el); });
    } else {
      [].forEach.call(rise, function (el) { el.classList.add("is-in"); });
    }

    var settle = document.querySelector("[data-settle]");
    if (settle) {
      var ticking = false;
      var update = function () {
        ticking = false;
        var p = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.7)));
        settle.style.setProperty("--p", p.toFixed(3));
      };
      settle.style.setProperty("--p", "0");
      window.addEventListener("scroll", function () {
        if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
      }, { passive: true });
    }
  } else {
    [].forEach.call(document.querySelectorAll(".hm-rise"), function (el) { el.classList.add("is-in"); });
  }

  /* ---------- hemsidor.html: announce CSS filter results ----------
     CSS handles visibility with or without JavaScript. Hidden screenshot
     posts are excluded; removing their hidden attributes needs no new counts. */

  var galleryFilter = document.querySelector(".gallery-page .gallery-filter");
  var galleryCount = document.getElementById("gallery-count");
  if (galleryFilter && galleryCount) {
    var galleryEntries = document.querySelectorAll(".gallery-page .gallery-index__item");
    var galleryPosts = document.querySelectorAll(".gallery-page .gallery-item");
    var galleryLastCount = galleryCount.textContent;
    function announceGallery() {
      var entries = [].filter.call(galleryEntries, function (el) { return getComputedStyle(el).display !== "none"; }).length;
      var posts = [].filter.call(galleryPosts, function (el) { return !el.hidden && getComputedStyle(el).display !== "none"; }).length;
      var message = "Showing " + entries + " of " + galleryEntries.length + " websites and " + posts + " screenshot pairs.";
      if (message === galleryLastCount) return;
      galleryLastCount = message;
      galleryCount.textContent = message;
    }
    galleryFilter.addEventListener("change", announceGallery);

    /* The viewport's centre is the reading position. Observe a two-pixel band
       there, so long and short posts select the same corresponding index row. */
    var galleryTrack = document.querySelector(".gallery-page .gallery-readnav__track");
    var galleryCursor = document.querySelector(".gallery-page .gallery-readnav__cursor");
    var galleryCurrentLink = null;
    var galleryMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    var galleryObserver = null;
    var galleryCurrent = null;
    var galleryCursorAnimation = null;
    var galleryCursorPosition = null;

    function markGalleryPost(post) {
      var row = post ? document.querySelector('.gallery-index__item[data-gallery-entry="' + post.getAttribute("data-gallery-entry") + '"]') : null;
      if (galleryCurrent) galleryCurrent.removeAttribute("aria-current");
      if (galleryCurrentLink) galleryCurrentLink.removeAttribute("aria-current");
      galleryCurrent = row;
      galleryCurrentLink = post ? galleryTrack.querySelector('[href="#' + post.id + '"]') : null;
      galleryTrack.classList.toggle("is-tracking", !!row);
      if (!row || !galleryCurrentLink) return;
      row.setAttribute("aria-current", "true");
      galleryCurrentLink.setAttribute("aria-current", "true");
      var position = "translateX(" + galleryCurrentLink.offsetLeft + "px) scaleX(" + galleryCurrentLink.offsetWidth + ")";
      if (galleryCursorAnimation) galleryCursorAnimation.cancel();
      galleryCursorAnimation = galleryCursor.animate([
        { transform: galleryCursorPosition || position },
        { transform: position }
      ], { duration: galleryCursorPosition && !galleryMotion.matches ? 360 : 0, easing: getComputedStyle(root).getPropertyValue("--ease").trim(), fill: "forwards" });
      galleryCursorPosition = position;
    }

    function updateGalleryPosition() {
      var centre = window.innerHeight / 2;
      var post = [].find.call(galleryPosts, function (el) {
        if (el.hidden || getComputedStyle(el).display === "none") return false;
        var rect = el.getBoundingClientRect();
        return rect.top <= centre + 1 && rect.bottom >= centre;
      });
      /* Keep the last reading position when returning to the index. A filter
         that excludes it clears the marker instead of pointing at a hidden row. */
      if (!post && galleryCurrent && getComputedStyle(galleryCurrent).display !== "none") {
        post = document.getElementById("post-" + galleryCurrent.getAttribute("data-gallery-entry"));
      }
      markGalleryPost(post || null);
    }

    function observeGalleryPosts() {
      if (galleryObserver) galleryObserver.disconnect();
      var half = Math.floor(window.innerHeight / 2);
      galleryObserver = new IntersectionObserver(updateGalleryPosition, {
        rootMargin: "-" + half + "px 0px -" + Math.max(0, window.innerHeight - half - 2) + "px 0px",
        threshold: 0
      });
      [].forEach.call(galleryPosts, function (el) {
        if (!el.hidden && getComputedStyle(el).display !== "none") galleryObserver.observe(el);
      });
      updateGalleryPosition();
    }

    if (galleryTrack && galleryCursor && "IntersectionObserver" in window && galleryCursor.animate) {
      document.querySelector(".gallery-page .gallery-content").addEventListener("click", function (event) {
        var link = event.target.closest('.gallery-index__name[href^="#post-"], .gallery-readnav__link[href^="#post-"]');
        if (!link) return;
        var post = document.getElementById(link.getAttribute("href").slice(1));
        if (post && !post.hidden) markGalleryPost(post);
      });
      galleryFilter.addEventListener("change", observeGalleryPosts);
      window.addEventListener("resize", observeGalleryPosts, { passive: true });
      window.addEventListener("pageshow", observeGalleryPosts);
      if (typeof galleryMotion.addEventListener === "function") {
        galleryMotion.addEventListener("change", observeGalleryPosts);
      } else if (typeof galleryMotion.addListener === "function") {
        galleryMotion.addListener(observeGalleryPosts);
      }
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(observeGalleryPosts);
      observeGalleryPosts();
    }
  }

  /* ---------- hemsidor.html: typing headline (legacy) ----------
     The word is erased and the next one typed. Width is locked to the
     longest word so the line does not jump. */

  var rota = document.querySelector(".rota");
  var giant = document.querySelector(".giant");
  var ord = rota && rota.getAttribute("data-ord") ? rota.getAttribute("data-ord").split(",") : [];

  function widest(el, texts) {
    var probe = document.createElement("span");
    var cs = window.getComputedStyle(el);
    probe.style.position = "absolute";
    probe.style.visibility = "hidden";
    probe.style.whiteSpace = "nowrap";
    probe.style.left = "-9999px";
    probe.style.font = cs.font;
    probe.style.letterSpacing = cs.letterSpacing;
    probe.style.textTransform = cs.textTransform;
    document.body.appendChild(probe);
    var max = 0;
    texts.forEach(function (t) {
      probe.textContent = t;
      if (probe.offsetWidth > max) max = probe.offsetWidth;
    });
    document.body.removeChild(probe);
    return max;
  }

  function fitGiant() {
    if (!giant || !rota) return;
    var box = document.querySelector(".hero__inner");
    if (!box) return;
    var cs = window.getComputedStyle(box);
    var avail = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    giant.style.setProperty("--fit", "1");
    rota.style.setProperty("--rota-w", "auto");
    var fixed = giant.querySelector(".giant__line--fixed");
    var w = widest(rota, ord);
    if (fixed && fixed.scrollWidth > w) w = fixed.scrollWidth;
    if (w > 0 && avail > 0 && w > avail) giant.style.setProperty("--fit", (avail / w).toFixed(3));
    rota.style.setProperty("--rota-w", Math.ceil(widest(rota, ord)) + "px");
  }

  if (giant && ord.length) {
    fitGiant();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitGiant);
    var ft;
    window.addEventListener("resize", function () {
      window.clearTimeout(ft);
      ft = window.setTimeout(fitGiant, 140);
    });
  }

  if (rota && ord.length > 1 && !reduce) {
    var out = rota.querySelector(".rota__word");
    var idx = 0;
    var text = ord[0];
    var draw = function (v) { text = v; out.textContent = v; };
    var erase = function () {
      rota.classList.add("is-typing");
      if (text.length === 0) {
        idx = (idx + 1) % ord.length;
        window.setTimeout(type, 160);
        return;
      }
      draw(text.slice(0, -1));
      window.setTimeout(erase, 45);
    };
    var type = function () {
      var goal = ord[idx];
      if (text.length === goal.length) {
        rota.classList.remove("is-typing");
        window.setTimeout(erase, 2300);
        return;
      }
      draw(goal.slice(0, text.length + 1));
      window.setTimeout(type, 68);
    };
    draw(ord[0]);
    window.setTimeout(erase, 2300);
  }

})();
