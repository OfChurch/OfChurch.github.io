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

  // 유의 사항 2: show the date two months from today (clamped to the month's last day).
  function addMonths(date, months) {
    var y = date.getFullYear();
    var m = date.getMonth() + months;
    var lastDay = new Date(y, m + 1, 0).getDate();
    return new Date(y, m, Math.min(date.getDate(), lastDay));
  }
  window.ofchAddMonths = addMonths; // kept for testing in the console

  var hint = document.querySelector("[data-two-months]");
  if (hint) {
    var target = hint.querySelector("[data-date]");
    try {
      // Built by hand: some engines print "27일 수" without brackets, which reads as "수입니다".
      var d = addMonths(new Date(), 2);
      var weekday = new Intl.DateTimeFormat("ko-KR", { weekday: "short" }).format(d);
      var text = d.getFullYear() + "년 " + (d.getMonth() + 1) + "월 " + d.getDate() + "일 (" + weekday + ")";
      if (target) {
        target.textContent = text;
        hint.hidden = false;
      }
    } catch (e) {
      /* leave the line hidden */
    }
  }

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
      copyLink("링크를 복사했어요. PC에서 열어 신청서를 받아 주세요");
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
})();
