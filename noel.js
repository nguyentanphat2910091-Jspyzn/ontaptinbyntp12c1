/**
 * =========================================================
 * noel.js — Hiệu ứng trang trí Giáng sinh (Noel) dùng chung
 * ---------------------------------------------------------
 * Thuần HTML/CSS/JS, không dùng thư viện hay ảnh ngoài.
 * Nhúng 1 dòng vào trước </body> của bất kỳ trang nào:
 *   <script src="./noel.js"></script>
 * Hết mùa lễ chỉ cần xóa dòng script đó là web sạch như cũ.
 * =========================================================
 */
(function () {
  const STORAGE_KEY = "hub_noel_enabled";
  const FLAKE_COUNT = 30;
  const CARD_SELECTORS = ".subject-card, .leaderboard-card, .hero-card, .card";

  function isNoelEnabledSaved() {
    try {
      const val = localStorage.getItem(STORAGE_KEY);
      if (val === "false" || val === "0") return false;
      return true; // Mặc định bật
    } catch (e) {
      return true;
    }
  }

  function saveNoelState(enabled) {
    try {
      localStorage.setItem(STORAGE_KEY, enabled ? "true" : "false");
    } catch (e) {}
  }

  function isDarkTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark";
  }

  function injectStyles() {
    if (document.getElementById("noel-styles")) return;

    const style = document.createElement("style");
    style.id = "noel-styles";
    style.textContent = `
      /* Canvas tuyết rơi */
      #noelSnowCanvas {
        position: fixed;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 9999;
        display: none;
      }

      body.noel-enabled #noelSnowCanvas {
        display: block;
      }

      /* Dải đèn nháy Noel trên mép trên cùng */
      .noel-lights {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        height: 22px;
        z-index: 10000;
        pointer-events: none;
        display: none;
        align-items: flex-start;
        justify-content: space-around;
        overflow: hidden;
        padding: 0 8px;
      }

      body.noel-enabled .noel-lights {
        display: flex;
      }

      .noel-lights::before {
        content: "";
        position: absolute;
        top: 0;
        left: -10px;
        right: -10px;
        height: 4px;
        border-bottom: 1.5px solid rgba(51, 65, 85, 0.45);
      }

      [data-theme="dark"] .noel-lights::before {
        border-bottom-color: rgba(148, 163, 184, 0.4);
      }

      .noel-bulb {
        position: relative;
        width: 7px;
        height: 10px;
        margin-top: 3px;
        border-radius: 50% 50% 60% 60%;
        background: var(--b-color);
        box-shadow: 0 0 8px 1px var(--b-glow);
        animation: noelTwinkle 2.4s ease-in-out infinite;
        animation-delay: var(--b-delay);
        transform-origin: top center;
      }

      .noel-bulb::before {
        content: "";
        position: absolute;
        top: -2px;
        left: 2px;
        width: 3px;
        height: 3px;
        border-radius: 1px;
        background: #334155;
      }

      .noel-bulb.c-red    { --b-color: #ef4444; --b-glow: rgba(239, 68, 68, 0.7); }
      .noel-bulb.c-green  { --b-color: #22c55e; --b-glow: rgba(34, 197, 94, 0.7); }
      .noel-bulb.c-gold   { --b-color: #facc15; --b-glow: rgba(250, 204, 21, 0.75); }
      .noel-bulb.c-white  { --b-color: #e0f2fe; --b-glow: rgba(125, 211, 252, 0.8); }

      @keyframes noelTwinkle {
        0%, 100% { opacity: 0.95; transform: scale(1); }
        50%      { opacity: 0.45; transform: scale(0.88); }
      }

      /* Mũ ông già Noel nhỏ gắn ở góc logo */
      .noel-santa-hat {
        position: absolute;
        top: -11px;
        left: -9px;
        width: 26px;
        height: 22px;
        pointer-events: none;
        z-index: 5;
        transform: rotate(-18deg);
        filter: drop-shadow(0 2px 3px rgba(15, 23, 42, 0.25));
        display: none;
      }

      body.noel-enabled .noel-santa-hat {
        display: block;
      }

      /* Lớp tuyết phủ mềm mại ở viền trên các khung/card */
      .noel-snowcap {
        position: absolute;
        top: -1px;
        left: 0;
        right: 0;
        height: 15px;
        pointer-events: none;
        z-index: 4;
        display: none;
        overflow: visible;
      }

      body.noel-enabled .noel-snowcap {
        display: block;
      }

      .noel-snowcap svg {
        width: 100%;
        height: 100%;
        display: block;
        filter: drop-shadow(0 2px 2.5px rgba(125, 179, 224, 0.45));
      }

      [data-theme="dark"] .noel-snowcap svg {
        filter: drop-shadow(0 2px 4px rgba(186, 230, 253, 0.22));
      }

      /* Đảm bảo phần mép trên của khung thẻ không bị lệch */
      .noel-snowcap-host {
        position: relative;
      }

      /* Nút bật/tắt hiệu ứng Noel đặt cạnh nút chuyển Dark/Light mode trên header */
      .noel-toggle-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        font-family: inherit;
        font-weight: 650;
        line-height: 1;
        white-space: nowrap;
        cursor: pointer;
        transition: transform 0.18s ease, border-color 0.2s ease, background-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease, opacity 0.2s ease;
      }

      /* Đồng bộ phong cách với nút .theme-toggle của index.html */
      .noel-toggle-btn.is-pill {
        height: 40px;
        padding: 0 14px;
        border-radius: 999px;
        font-size: 0.84rem;
        border: 1px solid rgba(15, 23, 42, 0.14);
        background: rgba(255, 255, 255, 0.9);
        color: #0b1220;
        box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
      }

      [data-theme="dark"] .noel-toggle-btn.is-pill {
        background: rgba(15, 23, 42, 0.82);
        border-color: rgba(148, 163, 184, 0.24);
        color: #f8fafc;
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35);
      }

      .noel-toggle-btn.is-on {
        border-color: rgba(22, 163, 74, 0.38);
      }

      [data-theme="dark"] .noel-toggle-btn.is-on {
        border-color: rgba(74, 222, 128, 0.38);
      }

      .noel-toggle-btn:hover {
        transform: translateY(-1px);
        border-color: rgba(239, 68, 68, 0.55);
      }

      .noel-toggle-btn:focus-visible {
        outline: 2px solid #06b6d4;
        outline-offset: 2px;
      }

      .noel-toggle-btn.is-off {
        opacity: 0.72;
      }

      @media (prefers-reduced-motion: reduce) {
        .noel-bulb {
          animation: none !important;
        }
        #noelSnowCanvas {
          display: none !important;
        }
      }

      @media (max-width: 640px) {
        .topbar-inner {
          flex-wrap: wrap;
          padding-top: 8px;
          padding-bottom: 8px;
          gap: 10px;
        }
        .noel-toggle-btn.is-pill {
          height: 36px;
          padding: 0 11px;
          font-size: 0.78rem;
        }
        .noel-lights {
          height: 18px;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function createLightsBar() {
    if (document.getElementById("noelLightsBar")) return;

    const bar = document.createElement("div");
    bar.id = "noelLightsBar";
    bar.className = "noel-lights";
    bar.setAttribute("aria-hidden", "true");

    const colors = ["c-red", "c-green", "c-gold", "c-white"];
    const count = Math.min(28, Math.max(14, Math.floor(window.innerWidth / 56)));

    for (let i = 0; i < count; i++) {
      const bulb = document.createElement("span");
      bulb.className = `noel-bulb ${colors[i % colors.length]}`;
      bulb.style.setProperty("--b-delay", `${(i * 0.23) % 2.4}s`);
      bar.appendChild(bulb);
    }

    document.body.appendChild(bar);
  }

  function addSantaHatToLogo() {
    const logo = document.querySelector(".brand-logo");
    if (!logo || logo.querySelector(".noel-santa-hat")) return;

    const pos = window.getComputedStyle(logo).position;
    if (pos === "static") {
      logo.style.position = "relative";
    }

    const hat = document.createElement("span");
    hat.className = "noel-santa-hat";
    hat.setAttribute("aria-hidden", "true");
    hat.innerHTML = `
      <svg viewBox="0 0 36 30" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M5 21 C7 9, 17 3, 29 9 C24 12, 23 16, 25 21 Z" fill="#dc2626"/>
        <path d="M18 6 C23 6, 28 8, 31 12" stroke="#b91c1c" stroke-width="1.5" stroke-linecap="round"/>
        <rect x="3" y="19" width="24" height="6.5" rx="3.25" fill="#f8fafc" stroke="#cbd5e1" stroke-width="0.9"/>
        <circle cx="31.2" cy="11.5" r="3.4" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.9"/>
      </svg>
    `;
    logo.appendChild(hat);
  }

  const SNOWCAP_SVG = `
    <svg viewBox="0 0 400 22" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M0,0 L400,0 L400,7 C382,11 372,4 354,8 C340,11 334,16 326,16 C318,16 314,9 300,7 C282,4 268,12 252,10 C236,8 228,14 214,13 C200,12 194,6 176,7 C158,8 148,15 138,15 C128,15 124,9 108,8 C90,7 78,12 60,9 C44,6 34,13 22,12 C12,11 6,8 0,7 Z" fill="#f8fbff" fill-opacity="0.95"/>
    </svg>
  `;

  function applySnowcaps() {
    const targets = document.querySelectorAll(CARD_SELECTORS);
    targets.forEach(function (el) {
      if (el.querySelector(":scope > .noel-snowcap")) return;
      const computed = window.getComputedStyle(el);
      if (computed.position === "static") {
        el.classList.add("noel-snowcap-host");
      }
      const cap = document.createElement("div");
      cap.className = "noel-snowcap";
      cap.setAttribute("aria-hidden", "true");
      cap.innerHTML = SNOWCAP_SVG;
      el.appendChild(cap);
    });
  }

  // Hệ thống tuyết rơi nhẹ trên Canvas
  let canvas = null;
  let ctx = null;
  let flakes = [];
  let rafId = null;
  let isEnabled = true;

  function initFlakes() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    flakes = [];
    for (let i = 0; i < FLAKE_COUNT; i++) {
      flakes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.8 + Math.random() * 2.8,
        speedY: 0.45 + Math.random() * 0.75,
        swayAmp: 0.35 + Math.random() * 0.65,
        swayFreq: 0.008 + Math.random() * 0.012,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.52 + Math.random() * 0.38
      });
    }
  }

  function resizeCanvas() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function drawFrame() {
    if (!isEnabled || !ctx || !canvas) {
      rafId = null;
      return;
    }

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const dark = isDarkTheme();

    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.phase += f.swayFreq;
      f.y += f.speedY;
      f.x += Math.sin(f.phase) * f.swayAmp;

      if (f.y > h + 8) {
        f.y = -8;
        f.x = Math.random() * w;
      }
      if (f.x > w + 8) f.x = -8;
      if (f.x < -8) f.x = w + 8;

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = dark
        ? `rgba(255, 255, 255, ${f.alpha.toFixed(2)})`
        : `rgba(125, 179, 232, ${(f.alpha * 0.78).toFixed(2)})`;
      ctx.fill();

      // Điểm sáng trắng ở tâm bông tuyết để nhìn rõ trên cả nền sáng & tối
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = dark
        ? `rgba(255, 255, 255, 0.95)`
        : `rgba(255, 255, 255, ${(f.alpha * 0.9).toFixed(2)})`;
      ctx.fill();
    }

    rafId = window.requestAnimationFrame(drawFrame);
  }

  function startSnow() {
    const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;
    if (!rafId) {
      rafId = window.requestAnimationFrame(drawFrame);
    }
  }

  function stopSnow() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (ctx && canvas) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  function createCanvas() {
    if (document.getElementById("noelSnowCanvas")) return;
    canvas = document.createElement("canvas");
    canvas.id = "noelSnowCanvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    ctx = canvas.getContext("2d");
    resizeCanvas();
    initFlakes();
    window.addEventListener("resize", resizeCanvas);
  }

  function createToggleButton() {
    let btn = document.getElementById("noelToggleBtn");
    if (btn) return btn;

    btn = document.createElement("button");
    btn.type = "button";
    btn.id = "noelToggleBtn";
    btn.className = "noel-toggle-btn";
    btn.setAttribute("aria-label", "Bật hoặc tắt hiệu ứng Giáng sinh");

    btn.addEventListener("click", function () {
      setEnabled(!isEnabled);
    });

    // Tự động đặt ngay cạnh nút chuyển giao diện Sáng / Tối trên mỗi trang
    const themeBtn = document.getElementById("themeToggle") || document.getElementById("themeBtn");
    if (themeBtn && themeBtn.parentNode) {
      if (themeBtn.classList.contains("btn")) {
        btn.classList.add("btn", "btn-sm");
      } else {
        btn.classList.add("is-pill");
      }
      themeBtn.parentNode.insertBefore(btn, themeBtn.nextSibling);
    } else {
      const container = document.querySelector(".topbar-right") || document.querySelector(".topbar-inner") || document.querySelector("header");
      btn.classList.add("is-pill");
      if (container) {
        container.appendChild(btn);
      } else {
        document.body.appendChild(btn);
      }
    }

    return btn;
  }

  function syncToggleUI() {
    const btn = document.getElementById("noelToggleBtn");
    if (!btn) return;
    btn.textContent = isEnabled ? "🎄 Noel: Bật" : "❄️ Noel: Tắt";
    btn.classList.toggle("is-on", isEnabled);
    btn.classList.toggle("is-off", !isEnabled);
    btn.setAttribute("aria-pressed", String(isEnabled));
    btn.setAttribute("title", isEnabled ? "Bấm để tắt hiệu ứng Noel" : "Bấm để bật hiệu ứng Noel");
  }

  function setEnabled(nextState) {
    isEnabled = Boolean(nextState);
    saveNoelState(isEnabled);
    document.body.classList.toggle("noel-enabled", isEnabled);
    syncToggleUI();

    if (isEnabled) {
      applySnowcaps();
      startSnow();
    } else {
      stopSnow();
    }
  }

  function observeDynamicCards() {
    if (!window.MutationObserver) return;
    let scheduled = false;
    const observer = new MutationObserver(function () {
      if (!isEnabled || scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(function () {
        scheduled = false;
        applySnowcaps();
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  function init() {
    injectStyles();
    createLightsBar();
    addSantaHatToLogo();
    createCanvas();
    applySnowcaps();
    createToggleButton();
    setEnabled(isNoelEnabledSaved());
    observeDynamicCards();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
