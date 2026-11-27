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

    var atBottom = function () {
      return window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    };
    var syncNext = function () {
      next.classList.toggle("is-hidden", atBottom());
    };

    next.addEventListener("click", function () {
      var line = (head ? head.getBoundingClientRect().bottom : 0) + 8;
      var target = null;
      for (var i = 0; i < sections.length; i++) {
        if (sections[i].getBoundingClientRect().top > line) {
          target = sections[i];
          break;
        }
      }
      var behavior = reduceMotion ? "auto" : "smooth";
      if (target) {
        target.scrollIntoView({ behavior: behavior, block: "start" });
      } else {
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: behavior });
      }
    });

    syncNext();
    window.addEventListener("scroll", syncNext, { passive: true });
    window.addEventListener("resize", syncNext);
  }
})();
