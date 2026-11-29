/* Season pop-up: the OFCH mark under a soft light that follows the pointer,
   with a short notice below it. What it says and whether it shows at all is
   decided by window.OFCH_POPUP in popup-config.js. */
(function () {
  "use strict";

  var cfg = window.OFCH_POPUP;
  if (!cfg || !window.HTMLDialogElement) return;

  var root = document.documentElement;
  var preview = /[?&]popup=([01])(?:&|$)/.exec(location.search);
  if (preview && preview[1] === "0") return;
  var forced = !!preview;   // ?popup=1 shows it whatever the settings and the "closed" records say

  function storage(kind) {
    try {
      return window[kind];
    } catch (e) {
      return null;   // storage can be blocked in private or in-app browsers
    }
  }
  var local = storage("localStorage");
  var session = storage("sessionStorage");
  var KEY = "ofch-popup:" + (cfg.id || "default");

  function read(store) {
    try {
      return store ? store.getItem(KEY) : null;
    } catch (e) {
      return null;
    }
  }
  function write(store, value) {
    try {
      if (store) store.setItem(KEY, value);
    } catch (e) { /* nothing to do: it will simply show again */ }
  }

  function two(n) {
    return (n < 10 ? "0" : "") + n;
  }
  function today() {
    var d = new Date();
    return d.getFullYear() + "-" + two(d.getMonth() + 1) + "-" + two(d.getDate());
  }

  function slash(path) {
    path = String(path).replace(/index\.html$/, "");
    return path.charAt(path.length - 1) === "/" ? path : path + "/";
  }
  function onThisPage() {
    var pages = cfg.pages && cfg.pages.length ? cfg.pages : ["/"];
    var here = slash(location.pathname);
    for (var i = 0; i < pages.length; i++) {
      if (pages[i] === "*" || slash(pages[i]) === here) return true;
    }
    return false;
  }

  if (!forced) {
    if (!cfg.enabled || !onThisPage()) return;
    if (cfg.until && today() > cfg.until) return;
    if (read(local) === today() || read(session) === "closed") return;
  }

  new Image().src = "/img/brand/ofch.svg";   // the mark is drawn through this file; fetch it early

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  // "*word*" becomes a highlighted <em>; everything is inserted as plain text
  function rich(node, text) {
    String(text).split("*").forEach(function (part, i) {
      if (!part) return;
      node.appendChild(i % 2 ? el("em", "", part) : document.createTextNode(part));
    });
  }

  var dialog = el("dialog", "pop");
  dialog.setAttribute("aria-labelledby", "pop-title");

  var card = el("div", "pop-card");
  card.tabIndex = -1;
  card.setAttribute("autofocus", "");   // focus lands on the card, so no ring is drawn around the close button on open
  var close = el("button", "pop-close");
  close.type = "button";
  close.setAttribute("aria-label", "닫기");
  // Icon: Lucide "x" (ISC License)
  close.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';

  var stage = el("div", "pop-stage");
  var logo = el("div", "pop-logo");
  logo.setAttribute("role", "img");
  logo.setAttribute("aria-label", "OFCH, BUILD A CHURCH");
  stage.appendChild(logo);

  var title = el("h2", "pop-title", cfg.title || "");
  title.id = "pop-title";
  var body = el("p", "pop-body");
  rich(body, cfg.body || "");

  var actions = el("div", "pop-actions");
  var cta = el("a", "btn btn-solid", cfg.button || "자세히 보기");
  cta.href = cfg.link || "/apply/";
  var later = el("button", "pop-later", "오늘 하루 보지 않기");
  later.type = "button";
  actions.appendChild(cta);
  actions.appendChild(later);

  card.appendChild(close);
  card.appendChild(stage);
  card.appendChild(title);
  if (cfg.body) card.appendChild(body);
  card.appendChild(actions);
  dialog.appendChild(card);

  // ---- the light ---------------------------------------------------------------
  // Position is a fraction of the mark's box: x 0..1 left to right, y 0..1 top to
  // bottom. The pointer sets where it should go; it eases there. Left alone for two
  // seconds, it drifts slowly from side to side by itself.
  var still = cfg.motion === false || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var light = { x: 0.12, y: 0.5 };
  var goal = { x: 0.12, y: 0.5 };
  var lastPointer = -1e9;
  var started = 0;
  var lastFrame = 0;
  var raf = 0;

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function paint() {
    logo.style.setProperty("--lx", (light.x * 100).toFixed(2) + "%");
    logo.style.setProperty("--ly", (light.y * 100).toFixed(2) + "%");
  }

  function frame(now) {
    if (!started) started = lastFrame = now;
    var dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    if (now - lastPointer > 2000) {
      var t = (now - started) / 1000;
      goal.x = 0.5 - 0.42 * Math.cos((t * 2 * Math.PI) / 9);
      goal.y = 0.5 + 0.35 * Math.sin((t * 2 * Math.PI) / 13);
    }
    var k = 1 - Math.exp(-dt * 4.2);
    light.x += (goal.x - light.x) * k;
    light.y += (goal.y - light.y) * k;
    paint();
    raf = requestAnimationFrame(frame);
  }

  function point(e) {
    var r = logo.getBoundingClientRect();
    if (!r.width) return;
    goal.x = clamp((e.clientX - r.left) / r.width, -0.1, 1.1);
    goal.y = clamp((e.clientY - r.top) / r.height, -0.6, 1.6);   // stays by the mark while the pointer reads the text below
    lastPointer = performance.now();
  }

  function run() {
    if (still || raf || document.hidden || !dialog.open) return;
    lastFrame = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function halt() {
    cancelAnimationFrame(raf);
    raf = 0;
  }

  if (still) {
    logo.classList.add("is-still");
  } else {
    dialog.addEventListener("pointermove", point);
    dialog.addEventListener("pointerdown", point);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) halt();
      else run();
    });
  }

  // ---- open and close ----------------------------------------------------------
  var dayOff = false;

  close.addEventListener("click", function () {
    dialog.close();
  });
  later.addEventListener("click", function () {
    dayOff = true;
    dialog.close();
  });
  dialog.addEventListener("click", function (e) {
    if (e.target === dialog) dialog.close();   // the dimmed area around the card
  });
  cta.addEventListener("click", function () {
    write(session, "closed");
  });
  dialog.addEventListener("close", function () {
    if (dayOff) write(local, today());
    write(session, "closed");
    halt();
    root.classList.remove("pop-open");
    if (dialog.parentNode) dialog.parentNode.removeChild(dialog);
  });

  function open() {
    if (typeof dialog.showModal !== "function") return;
    document.body.appendChild(dialog);
    paint();
    try {
      dialog.showModal();
    } catch (e) {
      dialog.parentNode.removeChild(dialog);
      return;
    }
    root.classList.add("pop-open");
    run();
  }

  window.__ofchPopup = { dialog: dialog, light: light, goal: goal };
  setTimeout(open, 450);
})();
