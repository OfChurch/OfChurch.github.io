(function () {
  "use strict";

  var toast = document.querySelector("[data-toast]");
  var toastTimer;

  function say(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("is-on");
    }, 2400);
  }

  // Older in-app browsers (KakaoTalk, Instagram) may lack the async Clipboard API.
  function legacyCopy(text) {
    var field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.top = "0";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    field.setSelectionRange(0, text.length);
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(field);
    return ok;
  }

  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(
        function () { return true; },
        function () { return legacyCopy(text); }
      );
    }
    return Promise.resolve(legacyCopy(text));
  }

  // Share the clean canonical address, not one carrying tracking parameters.
  var canonical = document.querySelector('link[rel="canonical"]');
  var pageUrl = canonical ? canonical.href : location.href;

  function copyLink(doneMessage) {
    copy(pageUrl).then(function (ok) {
      say(ok ? doneMessage : "복사하지 못했어요. 주소창에서 링크를 복사해 주세요");
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-share]"), function (button) {
    button.addEventListener("click", function () {
      if (navigator.share) {
        navigator
          .share({ title: document.title, url: pageUrl })
          .catch(function (err) {
            if (err && err.name === "AbortError") return;
            copyLink("링크를 복사했어요");
          });
        return;
      }
      copyLink("링크를 복사했어요");
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll("[data-copy]"), function (button) {
    button.addEventListener("click", function () {
      copy(button.getAttribute("data-copy")).then(function (ok) {
        say(ok ? "이메일 주소를 복사했어요" : "복사하지 못했어요. 주소를 길게 눌러 복사해 주세요");
      });
    });
  });

  // In-app browsers often cannot save downloaded files.
  var ua = navigator.userAgent || "";
  var inApp =
    /Instagram|KAKAOTALK|KAKAOSTORY|BAND\/|DaumApps|NAVER\(inapp|FBAN|FBAV|Line\//i.test(ua) ||
    (/Android/.test(ua) && /; wv\)/.test(ua)) ||
    (/iPhone|iPad|iPod/.test(ua) && !/Safari\//.test(ua));

  if (inApp) {
    Array.prototype.forEach.call(document.querySelectorAll("[data-inapp]"), function (box) {
      box.hidden = false;
      var kakao = box.querySelector("[data-open-external]");
      if (kakao && /KAKAOTALK/i.test(ua)) {
        kakao.href = "kakaotalk://web/openExternal?url=" + encodeURIComponent(location.href);
        kakao.hidden = false;
      }
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-copy-link]"), function (button) {
    button.addEventListener("click", function () {
      copyLink("링크를 복사했어요. PC에서 열어 파일을 받아 주세요");
    });
  });
  // Sticky header: hairline once the page scrolls; on the home page the small
  // logo appears only after the big mark has scrolled out of view.
  var head = document.querySelector("[data-head]");
  if (head) {
    var onScroll = function () {
      head.classList.toggle("is-stuck", window.scrollY > 4);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    var mark = document.querySelector(".mega");
    if (mark && "IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        head.classList.toggle("show-brand", !entries[0].isIntersecting);
      }, { rootMargin: "-80px 0px 0px 0px" }).observe(mark);
    } else {
      head.classList.add("show-brand");
    }
  }

  // "Next" button: each press moves to the next section, which stops on the
  // header line (scroll-padding-top). Hidden once the page bottom is reached.
  var sections = Array.prototype.slice.call(document.querySelectorAll("main > section"));
  if (sections.length > 1) {
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var next = document.createElement("button");
    next.type = "button";
    next.className = "next-btn";
    next.setAttribute("aria-label", "다음 화면으로");
    // Icon: Lucide "chevron-down" (ISC License)
    next.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m6 9 6 6 6-6"/></svg>';
    document.body.appendChild(next);
    document.body.classList.add("has-next");

    var root = document.documentElement;
    var atBottom = function () {
      return window.innerHeight + window.scrollY >= root.scrollHeight - 4;
    };
    var syncNext = function () {
      next.classList.toggle("is-hidden", atBottom());
    };

    // Scroll positions a page can rest on: each section's top on the header
    // line (scroll-padding-top), then the very bottom so the footer is reachable.
    var pad = function () {
      var v = parseFloat(getComputedStyle(root).scrollPaddingTop);
      return isNaN(v) ? (head ? head.offsetHeight - 2 : 0) : v;
    };
    var stops = function () {
      var p = pad();
      var max = root.scrollHeight - window.innerHeight;
      var list = [];
      sections.forEach(function (s) {
        var y = Math.max(0, Math.min(Math.round(s.getBoundingClientRect().top + window.scrollY - p), max));
        if (!list.length || y > list[list.length - 1] + 2) list.push(y);
      });
      if (max > list[list.length - 1] + 2) list.push(max);
      return list;
    };
    var currentIndex = function (s) {
      var k = 0;
      for (var i = 0; i < s.length; i++) if (s[i] <= window.scrollY + 2) k = i;
      return k;
    };

    var lockUntil = 0;
    var go = function (y) {
      lockUntil = Date.now() + (reduceMotion ? 150 : 750);
      window.scrollTo({ top: y, behavior: reduceMotion ? "auto" : "smooth" });
    };

    // Where a one-section move in direction dir (1 = down, -1 = up) lands.
    // null means "let the browser scroll": inside a section taller than the
    // screen (small phones), above the first section, or past the last stop.
    var target = function (dir) {
      var s = stops();
      var k = currentIndex(s);
      var y = window.scrollY;
      var view = window.innerHeight - pad();
      if (dir > 0) {
        if (k >= s.length - 1) return null;
        if (y < s[k + 1] - view - 2) return null; // still reading a tall section
        return s[k + 1];
      }
      if (y > s[k] + 2) {
        var tall = s[k + 1] !== undefined && s[k + 1] - s[k] > view + 2;
        return tall ? null : s[k];
      }
      if (k === 0) return null;
      return Math.max(s[k - 1], s[k] - view); // a tall section above opens at its end
    };

    next.addEventListener("click", function () {
      var s = stops();
      var k = currentIndex(s);
      if (k < s.length - 1) go(s[k + 1]);
    });

    // Mouse wheel / trackpad: one gesture moves exactly one section. A stream of
    // events (wheel spin, trackpad inertia) counts as one gesture until it pauses.
    var lastWheel = 0;
    var wheelUsed = false;
    window.addEventListener(
      "wheel",
      function (e) {
        if (e.ctrlKey) return; // pinch-zoom
        var now = Date.now();
        if (now - lastWheel > 160) wheelUsed = false;
        lastWheel = now;
        var dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1);
        if (Math.abs(dy) < 1 || Math.abs(e.deltaX) > Math.abs(dy)) return;
        if (now < lockUntil || wheelUsed) {
          e.preventDefault();
          return;
        }
        var t = target(dy > 0 ? 1 : -1);
        if (t === null) return;
        e.preventDefault();
        wheelUsed = true;
        go(t);
      },
      { passive: false }
    );

    // Touch: a short swipe moves one section, like pressing the button.
    var touch = null;
    window.addEventListener(
      "touchstart",
      function (e) {
        touch = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, dy: 0, mode: null, to: null } : null;
      },
      { passive: true }
    );
    window.addEventListener(
      "touchmove",
      function (e) {
        if (!touch || e.touches.length !== 1) return;
        if (Date.now() < lockUntil) {
          if (e.cancelable) e.preventDefault();
          return;
        }
        var dx = touch.x - e.touches[0].clientX;
        var dy = touch.y - e.touches[0].clientY;
        touch.dy = dy;
        if (touch.mode === null) {
          if (dx === 0 && dy === 0) return;
          if (Math.abs(dx) > Math.abs(dy)) {
            touch.mode = "native";
            return;
          }
          touch.to = target(dy > 0 ? 1 : -1);
          touch.mode = touch.to === null ? "native" : "page";
        }
        if (touch.mode === "page" && e.cancelable) e.preventDefault();
      },
      { passive: false }
    );
    window.addEventListener(
      "touchend",
      function () {
        if (touch && touch.mode === "page" && Math.abs(touch.dy) >= 36) go(touch.to);
        touch = null;
      },
      { passive: true }
    );
    window.addEventListener("touchcancel", function () {
      touch = null;
    });

    syncNext();
    window.addEventListener("scroll", syncNext, { passive: true });
    window.addEventListener("resize", syncNext);
  }
})();
