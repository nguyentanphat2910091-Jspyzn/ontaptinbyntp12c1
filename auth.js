/**
 * =========================================================
 * auth.js — Module nhập tên người dùng dùng chung cho toàn bộ Hub & các môn
 * ---------------------------------------------------------
 * Nhúng vào bất kỳ trang HTML nào bằng 1 dòng duy nhất:
 *   <script src="./auth.js"></script>
 *
 * Cấu hình Google Sheets (tùy chọn):
 *   Dán URL Google Apps Script Web App vào USER_LOG_SHEET_URL bên dưới.
 *   Nếu để trống "", hệ thống chỉ lưu cục bộ trong localStorage.
 * =========================================================
 */
const USER_LOG_SHEET_URL = "https://script.google.com/macros/s/AKfycbxjFVOp8iing4OqqR7n8nCuvPHmFR2bMYTqvdImBNz__aZGtwSX4K805YbPrXvpyXaSyg/exec";

(function () {
  const KEY_NAME = "hub_username";
  const KEY_IS_GUEST = "hub_is_guest";

  function safeGet(key) {
    try {
      return (localStorage.getItem(key) || "").trim();
    } catch (e) {
      return "";
    }
  }

  function safeSet(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {}
  }

  function safeRemove(key) {
    try {
      localStorage.removeItem(key);
    } catch (e) {}
  }

  function getUser() {
    return {
      name: safeGet(KEY_NAME),
      isGuest: safeGet(KEY_IS_GUEST) === "1"
    };
  }

  async function hashPassword(password) {
    const data = new TextEncoder().encode(String(password));
    const buffer = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(buffer))
      .map(function (b) { return b.toString(16).padStart(2, "0"); })
      .join("");
  }

  function sendUserLog(eventType, name) {
    const endpoint = (USER_LOG_SHEET_URL || "").trim();
    if (!endpoint) return;

    try {
      fetch(endpoint, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: eventType,
          name: name,
          page: window.location.pathname,
          time: new Date().toISOString()
        })
      }).catch(function () {});
    } catch (e) {}
  }

  function injectStyles() {
    if (document.getElementById("hub-auth-styles")) return;

    const style = document.createElement("style");
    style.id = "hub-auth-styles";
    style.textContent = `
      .hub-auth-widget {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 4px 5px 4px 12px;
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.045);
        border: 1px solid rgba(15, 23, 42, 0.11);
        font-size: 0.83rem;
        line-height: 1.2;
        max-width: 100%;
      }

      [data-theme="dark"] .hub-auth-widget {
        background: rgba(148, 163, 184, 0.12);
        border-color: rgba(148, 163, 184, 0.24);
      }

      .hub-auth-greeting {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        color: inherit;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: 210px;
      }

      .hub-auth-greeting strong {
        font-weight: 700;
        color: #0891b2;
      }

      [data-theme="dark"] .hub-auth-greeting strong {
        color: #22d3ee;
      }

      .hub-auth-change-btn {
        appearance: none;
        border: 1px solid rgba(15, 23, 42, 0.14);
        background: #ffffff;
        color: #334155;
        font-family: inherit;
        font-size: 0.74rem;
        font-weight: 700;
        padding: 4px 10px;
        border-radius: 999px;
        cursor: pointer;
        white-space: nowrap;
        transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
      }

      .hub-auth-change-btn:hover {
        border-color: #06b6d4;
        color: #0891b2;
        background: #ecfeff;
      }

      [data-theme="dark"] .hub-auth-change-btn {
        background: #1e293b;
        border-color: rgba(148, 163, 184, 0.28);
        color: #e2e8f0;
      }

      [data-theme="dark"] .hub-auth-change-btn:hover {
        border-color: #22d3ee;
        color: #22d3ee;
        background: rgba(6, 182, 212, 0.16);
      }

      .hub-auth-logout-btn {
        appearance: none;
        border: 1px solid rgba(220, 38, 38, 0.24);
        background: rgba(239, 68, 68, 0.06);
        color: #b91c1c;
        font-family: inherit;
        font-size: 0.74rem;
        font-weight: 700;
        padding: 4px 10px;
        border-radius: 999px;
        cursor: pointer;
        white-space: nowrap;
        transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
      }

      .hub-auth-logout-btn:hover {
        border-color: #ef4444;
        color: #dc2626;
        background: #fef2f2;
      }

      [data-theme="dark"] .hub-auth-logout-btn {
        background: rgba(239, 68, 68, 0.12);
        border-color: rgba(248, 113, 113, 0.3);
        color: #fca5a5;
      }

      [data-theme="dark"] .hub-auth-logout-btn:hover {
        border-color: #f87171;
        color: #fecaca;
        background: rgba(239, 68, 68, 0.24);
      }

      .hub-auth-change-btn:focus-visible,
      .hub-auth-logout-btn:focus-visible {
        outline: 2px solid #06b6d4;
        outline-offset: 2px;
      }

      .hub-header-actions {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
        justify-content: flex-end;
      }

      /* Modal overlay */
      .hub-auth-overlay {
        position: fixed;
        inset: 0;
        z-index: 9999;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 18px;
        background: rgba(15, 23, 42, 0.48);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        opacity: 0;
        visibility: hidden;
        transition: opacity 0.24s ease, visibility 0.24s ease;
      }

      .hub-auth-overlay.is-open {
        opacity: 1;
        visibility: visible;
      }

      .hub-auth-modal {
        width: 100%;
        max-width: 420px;
        border-radius: 22px;
        background: #ffffff;
        color: #0f172a;
        border: 1px solid rgba(15, 23, 42, 0.1);
        box-shadow: 0 28px 60px -16px rgba(15, 23, 42, 0.35);
        padding: 28px 26px 24px;
        transform: translateY(14px) scale(0.97);
        transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
        font-family: 'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, Roboto, Arial, sans-serif;
      }

      .hub-auth-overlay.is-open .hub-auth-modal {
        transform: translateY(0) scale(1);
      }

      [data-theme="dark"] .hub-auth-modal {
        background: #0f172a;
        color: #f1f5f9;
        border-color: rgba(148, 163, 184, 0.2);
        box-shadow: 0 30px 64px -16px rgba(0, 0, 0, 0.72);
      }

      .hub-auth-icon {
        width: 48px;
        height: 48px;
        border-radius: 14px;
        display: grid;
        place-items: center;
        background: linear-gradient(135deg, #06b6d4 0%, #6366f1 100%);
        color: #ffffff;
        margin-bottom: 16px;
        box-shadow: 0 10px 22px -6px rgba(6, 182, 212, 0.48);
      }

      .hub-auth-modal h2 {
        margin: 0 0 6px;
        font-size: 1.35rem;
        font-weight: 800;
        letter-spacing: -0.02em;
      }

      .hub-auth-subtitle {
        margin: 0 0 20px;
        font-size: 0.9rem;
        color: #475569;
        line-height: 1.5;
      }

      [data-theme="dark"] .hub-auth-subtitle {
        color: #94a3b8;
      }

      .hub-auth-field {
        margin-bottom: 14px;
      }

      .hub-auth-field label {
        display: block;
        font-size: 0.83rem;
        font-weight: 700;
        margin-bottom: 6px;
        color: inherit;
      }

      .hub-auth-req {
        color: #ef4444;
      }

      .hub-auth-opt {
        font-weight: 500;
        color: #64748b;
        font-size: 0.78rem;
      }

      [data-theme="dark"] .hub-auth-opt {
        color: #94a3b8;
      }

      .hub-auth-input {
        width: 100%;
        height: 44px;
        padding: 0 14px;
        border-radius: 12px;
        border: 1px solid #cbd5e1;
        background: #f8fafc;
        color: #0f172a;
        font-family: inherit;
        font-size: 0.95rem;
        transition: border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
      }

      .hub-auth-input:focus {
        outline: none;
        border-color: #06b6d4;
        background: #ffffff;
        box-shadow: 0 0 0 3px rgba(6, 182, 212, 0.2);
      }

      .hub-auth-input.is-error {
        border-color: #ef4444;
        box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.16);
      }

      .hub-auth-pass-wrap {
        position: relative;
        display: flex;
        align-items: center;
      }

      .hub-auth-pass-wrap .hub-auth-input {
        padding-right: 44px;
      }

      .hub-auth-eye-btn {
        position: absolute;
        right: 6px;
        width: 34px;
        height: 34px;
        border: 0;
        border-radius: 9px;
        background: transparent;
        color: #64748b;
        display: grid;
        place-items: center;
        cursor: pointer;
        transition: background-color 0.2s ease, color 0.2s ease;
      }

      .hub-auth-eye-btn:hover {
        background: rgba(15, 23, 42, 0.06);
        color: #0f172a;
      }

      [data-theme="dark"] .hub-auth-eye-btn {
        color: #94a3b8;
      }

      [data-theme="dark"] .hub-auth-eye-btn:hover {
        background: rgba(148, 163, 184, 0.14);
        color: #f8fafc;
      }

      .hub-auth-submit:disabled {
        opacity: 0.72;
        cursor: wait;
        transform: none;
      }

      .hub-auth-tabs {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 4px;
        padding: 4px;
        border-radius: 12px;
        background: rgba(15, 23, 42, 0.05);
        border: 1px solid rgba(15, 23, 42, 0.08);
        margin-bottom: 18px;
      }

      [data-theme="dark"] .hub-auth-tabs {
        background: rgba(148, 163, 184, 0.1);
        border-color: rgba(148, 163, 184, 0.18);
      }

      .hub-auth-tab {
        appearance: none;
        border: 0;
        background: transparent;
        color: #475569;
        font-family: inherit;
        font-size: 0.85rem;
        font-weight: 700;
        height: 36px;
        border-radius: 9px;
        cursor: pointer;
        transition: background-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease;
      }

      .hub-auth-tab:hover {
        color: #0f172a;
      }

      .hub-auth-tab.is-active {
        background: #ffffff;
        color: #0e7490;
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.1);
      }

      [data-theme="dark"] .hub-auth-tab {
        color: #94a3b8;
      }

      [data-theme="dark"] .hub-auth-tab:hover {
        color: #f8fafc;
      }

      [data-theme="dark"] .hub-auth-tab.is-active {
        background: #1e293b;
        color: #22d3ee;
        box-shadow: 0 3px 10px rgba(0, 0, 0, 0.35);
      }

      .hub-auth-guest-tag {
        font-size: 0.76rem;
        font-weight: 600;
        color: #64748b;
        margin-left: 2px;
      }

      [data-theme="dark"] .hub-auth-guest-tag {
        color: #94a3b8;
      }

      [data-theme="dark"] .hub-auth-input {
        background: #1e293b;
        border-color: #334155;
        color: #f8fafc;
      }

      [data-theme="dark"] .hub-auth-input:focus {
        background: #0f172a;
        border-color: #22d3ee;
        box-shadow: 0 0 0 3px rgba(34, 211, 238, 0.22);
      }

      .hub-auth-error {
        min-height: 18px;
        margin: 4px 0 0;
        font-size: 0.8rem;
        font-weight: 600;
        color: #dc2626;
      }

      [data-theme="dark"] .hub-auth-error {
        color: #f87171;
      }

      .hub-auth-actions {
        display: flex;
        gap: 10px;
        margin-top: 16px;
      }

      .hub-auth-submit {
        flex: 1;
        height: 45px;
        border: 0;
        border-radius: 12px;
        background: linear-gradient(135deg, #06b6d4 0%, #4f46e5 100%);
        color: #ffffff;
        font-family: inherit;
        font-size: 0.95rem;
        font-weight: 700;
        cursor: pointer;
        box-shadow: 0 10px 22px -8px rgba(6, 182, 212, 0.55);
        transition: transform 0.18s ease, box-shadow 0.2s ease, opacity 0.2s ease;
      }

      .hub-auth-submit:hover {
        transform: translateY(-1px);
        box-shadow: 0 14px 26px -8px rgba(6, 182, 212, 0.65);
      }

      .hub-auth-submit:active {
        transform: translateY(0);
      }

      .hub-auth-cancel {
        height: 45px;
        padding: 0 16px;
        border-radius: 12px;
        border: 1px solid #cbd5e1;
        background: transparent;
        color: #475569;
        font-family: inherit;
        font-size: 0.9rem;
        font-weight: 600;
        cursor: pointer;
        transition: background-color 0.2s ease, border-color 0.2s ease;
      }

      .hub-auth-cancel:hover {
        background: #f1f5f9;
        border-color: #94a3b8;
      }

      [data-theme="dark"] .hub-auth-cancel {
        border-color: #334155;
        color: #cbd5e1;
      }

      [data-theme="dark"] .hub-auth-cancel:hover {
        background: #1e293b;
      }

      .hub-auth-note {
        margin: 14px 0 0;
        font-size: 0.76rem;
        color: #64748b;
        text-align: center;
      }

      [data-theme="dark"] .hub-auth-note {
        color: #94a3b8;
      }

      @media (max-width: 640px) {
        .hub-auth-greeting {
          max-width: 150px;
          font-size: 0.78rem;
        }
        .hub-auth-modal {
          padding: 24px 20px 20px;
        }
      }
    `;
    document.head.appendChild(style);
  }

  let overlayEl = null;
  let formEl = null;
  let nameInputEl = null;
  let passInputEl = null;
  let eyeBtnEl = null;
  let errorEl = null;
  let passErrorEl = null;
  let submitBtnEl = null;
  let cancelBtnEl = null;
  let widgetEl = null;
  let greetingNameEl = null;
  let prevBodyOverflow = "";
  let canCloseCurrent = false;

  function buildWidget() {
    if (widgetEl) return widgetEl;

    widgetEl = document.createElement("div");
    widgetEl.className = "hub-auth-widget";
    widgetEl.id = "hubAuthWidget";
    widgetEl.style.display = "none";

    const greeting = document.createElement("span");
    greeting.className = "hub-auth-greeting";
    greeting.appendChild(document.createTextNode("Xin chào, "));

    greetingNameEl = document.createElement("strong");
    greetingNameEl.textContent = "";
    greeting.appendChild(greetingNameEl);

    const changeBtn = document.createElement("button");
    changeBtn.type = "button";
    changeBtn.className = "hub-auth-change-btn";
    changeBtn.textContent = "Đổi tên";
    changeBtn.addEventListener("click", function () {
      openModal(true);
    });

    const logoutBtn = document.createElement("button");
    logoutBtn.type = "button";
    logoutBtn.className = "hub-auth-logout-btn";
    logoutBtn.textContent = "Đăng xuất";
    logoutBtn.addEventListener("click", function () {
      handleLogout();
    });

    widgetEl.appendChild(greeting);
    widgetEl.appendChild(changeBtn);
    widgetEl.appendChild(logoutBtn);

    // Chèn gọn vào thanh header có sẵn của index.html hoặc tin.html / các môn khác
    const topbarRight = document.querySelector(".topbar-right");
    const themeToggle = document.getElementById("themeToggle");
    const topbarInner = document.querySelector(".topbar-inner");

    if (topbarRight) {
      topbarRight.insertBefore(widgetEl, topbarRight.firstChild);
    } else if (themeToggle && themeToggle.parentNode) {
      const wrap = document.createElement("div");
      wrap.className = "hub-header-actions";
      themeToggle.parentNode.insertBefore(wrap, themeToggle);
      wrap.appendChild(widgetEl);
      wrap.appendChild(themeToggle);
    } else if (topbarInner) {
      topbarInner.appendChild(widgetEl);
    } else {
      widgetEl.style.position = "fixed";
      widgetEl.style.top = "12px";
      widgetEl.style.right = "12px";
      widgetEl.style.zIndex = "900";
      document.body.appendChild(widgetEl);
    }

    return widgetEl;
  }

  function updateWidget() {
    const user = getUser();
    buildWidget();

    if (user.name) {
      greetingNameEl.textContent = user.isGuest ? `${user.name} (Khách)` : user.name;
      widgetEl.title = user.isGuest ? `${user.name} (Khách)` : user.name;
      widgetEl.style.display = "inline-flex";
    } else {
      widgetEl.style.display = "none";
    }
  }

  function buildModal() {
    if (overlayEl) return overlayEl;

    overlayEl = document.createElement("div");
    overlayEl.className = "hub-auth-overlay";
    overlayEl.id = "hubAuthOverlay";
    overlayEl.setAttribute("role", "dialog");
    overlayEl.setAttribute("aria-modal", "true");
    overlayEl.setAttribute("aria-labelledby", "hubAuthTitle");

    overlayEl.innerHTML = `
      <div class="hub-auth-modal">
        <div class="hub-auth-icon" aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
          </svg>
        </div>
        <h2 id="hubAuthTitle">Chào mừng bạn!</h2>
        <p class="hub-auth-subtitle">Chọn đăng nhập bằng tài khoản có mật khẩu hoặc tiếp tục nhanh với tư cách Khách.</p>
        <div class="hub-auth-tabs" role="tablist" aria-label="Chế độ đăng nhập">
          <button type="button" class="hub-auth-tab is-active" id="hubAuthTabAccount" role="tab" aria-selected="true">Tài khoản</button>
          <button type="button" class="hub-auth-tab" id="hubAuthTabGuest" role="tab" aria-selected="false">Khách</button>
        </div>
        <form id="hubAuthForm" novalidate>
          <div class="hub-auth-field">
            <label for="hubAuthName" id="hubAuthNameLabel">Tên người dùng <span class="hub-auth-req">*</span></label>
            <input type="text" id="hubAuthName" class="hub-auth-input" placeholder="Nhập tên của bạn..." autocomplete="username" maxlength="60" required />
            <p class="hub-auth-error" id="hubAuthError" role="alert"></p>
          </div>
          <div class="hub-auth-field" id="hubAuthPassField">
            <label for="hubAuthPass">Mật khẩu <span class="hub-auth-req">*</span></label>
            <div class="hub-auth-pass-wrap">
              <input type="password" id="hubAuthPass" class="hub-auth-input" placeholder="Nhập mật khẩu..." autocomplete="current-password" maxlength="128" required />
              <button type="button" class="hub-auth-eye-btn" id="hubAuthEye" aria-label="Hiện hoặc ẩn mật khẩu" title="Hiện mật khẩu">
                <svg class="eye-open" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
                <svg class="eye-closed" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:none;">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                  <line x1="1" y1="1" x2="23" y2="23"></line>
                </svg>
              </button>
            </div>
            <p class="hub-auth-error" id="hubAuthPassError" role="alert"></p>
          </div>
          <div class="hub-auth-actions">
            <button type="submit" class="hub-auth-submit" id="hubAuthSubmit">Vào ôn tập</button>
            <button type="button" class="hub-auth-cancel" id="hubAuthCancel" style="display:none;">Hủy</button>
          </div>
        </form>
        <p class="hub-auth-note" id="hubAuthNote">Nếu tên chưa tồn tại sẽ tự động tạo tài khoản mới. Không dùng mật khẩu cá nhân quan trọng.</p>
      </div>
    `;

    document.body.appendChild(overlayEl);

    formEl = overlayEl.querySelector("#hubAuthForm");
    nameInputEl = overlayEl.querySelector("#hubAuthName");
    passInputEl = overlayEl.querySelector("#hubAuthPass");
    eyeBtnEl = overlayEl.querySelector("#hubAuthEye");
    errorEl = overlayEl.querySelector("#hubAuthError");
    passErrorEl = overlayEl.querySelector("#hubAuthPassError");
    submitBtnEl = overlayEl.querySelector("#hubAuthSubmit");
    cancelBtnEl = overlayEl.querySelector("#hubAuthCancel");

    const tabAccountEl = overlayEl.querySelector("#hubAuthTabAccount");
    const tabGuestEl = overlayEl.querySelector("#hubAuthTabGuest");
    const nameLabelEl = overlayEl.querySelector("#hubAuthNameLabel");
    const passFieldEl = overlayEl.querySelector("#hubAuthPassField");
    const noteEl = overlayEl.querySelector("#hubAuthNote");
    let authMode = "account";

    function setAuthMode(mode) {
      authMode = mode === "guest" ? "guest" : "account";
      const isGuestMode = authMode === "guest";

      tabAccountEl.classList.toggle("is-active", !isGuestMode);
      tabAccountEl.setAttribute("aria-selected", String(!isGuestMode));
      tabGuestEl.classList.toggle("is-active", isGuestMode);
      tabGuestEl.setAttribute("aria-selected", String(isGuestMode));

      passFieldEl.style.display = isGuestMode ? "none" : "";
      nameLabelEl.innerHTML = isGuestMode
        ? 'Tên hiển thị của bạn <span class="hub-auth-req">*</span>'
        : 'Tên người dùng <span class="hub-auth-req">*</span>';
      nameInputEl.placeholder = isGuestMode ? "Nhập tên hiển thị..." : "Nhập tên của bạn...";
      noteEl.textContent = isGuestMode
        ? "Tài khoản khách không cần mật khẩu, nhưng sau khi đăng xuất sẽ không thể đăng nhập lại vào tên này."
        : "Nếu tên chưa tồn tại sẽ tự động tạo tài khoản mới. Không dùng mật khẩu cá nhân quan trọng.";

      nameInputEl.classList.remove("is-error");
      passInputEl.classList.remove("is-error");
      errorEl.textContent = "";
      passErrorEl.textContent = "";
      nameInputEl.focus();
    }

    tabAccountEl.addEventListener("click", function () { setAuthMode("account"); });
    tabGuestEl.addEventListener("click", function () { setAuthMode("guest"); });
    overlayEl._setAuthMode = setAuthMode;

    nameInputEl.addEventListener("input", function () {
      if (nameInputEl.classList.contains("is-error")) {
        nameInputEl.classList.remove("is-error");
        errorEl.textContent = "";
      }
    });

    passInputEl.addEventListener("input", function () {
      if (passInputEl.classList.contains("is-error")) {
        passInputEl.classList.remove("is-error");
        passErrorEl.textContent = "";
      }
    });

    eyeBtnEl.addEventListener("click", function () {
      const showing = passInputEl.type === "text";
      passInputEl.type = showing ? "password" : "text";
      eyeBtnEl.querySelector(".eye-open").style.display = showing ? "block" : "none";
      eyeBtnEl.querySelector(".eye-closed").style.display = showing ? "none" : "block";
      eyeBtnEl.title = showing ? "Hiện mật khẩu" : "Ẩn mật khẩu";
      passInputEl.focus();
    });

    cancelBtnEl.addEventListener("click", function () {
      if (canCloseCurrent) closeModal();
    });

    // Không cho đóng bằng cách bấm nền khi bắt buộc nhập tên
    overlayEl.addEventListener("click", function (event) {
      if (event.target === overlayEl && canCloseCurrent) {
        closeModal();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && overlayEl.classList.contains("is-open")) {
        if (canCloseCurrent) {
          closeModal();
        } else {
          event.preventDefault();
        }
      }
    });

    formEl.addEventListener("submit", async function (event) {
      event.preventDefault();
      const name = (nameInputEl.value || "").trim();
      const isGuestMode = authMode === "guest";
      const password = passInputEl.value || "";

      if (!name) {
        nameInputEl.classList.add("is-error");
        errorEl.textContent = isGuestMode ? "Vui lòng nhập tên hiển thị của bạn." : "Vui lòng nhập tên người dùng.";
        nameInputEl.focus();
        return;
      }

      if (!isGuestMode && !password.trim()) {
        passInputEl.classList.add("is-error");
        passErrorEl.textContent = "Vui lòng nhập mật khẩu.";
        passInputEl.focus();
        return;
      }

      const endpoint = (USER_LOG_SHEET_URL || "").trim();
      if (!endpoint) {
        safeSet(KEY_NAME, name);
        if (isGuestMode) {
          safeSet(KEY_IS_GUEST, "1");
        } else {
          safeRemove(KEY_IS_GUEST);
        }
        updateWidget();
        closeModal();
        return;
      }

      submitBtnEl.disabled = true;
      submitBtnEl.textContent = "Đang kiểm tra...";
      nameInputEl.classList.remove("is-error");
      passInputEl.classList.remove("is-error");
      errorEl.textContent = "";
      passErrorEl.textContent = "";

      try {
        let payload;
        if (isGuestMode) {
          payload = {
            event: "guest_login",
            name: name,
            page: window.location.pathname,
            time: new Date().toISOString()
          };
        } else {
          const passHash = await hashPassword(password);
          payload = {
            event: "auth_login",
            name: name,
            passHash: passHash,
            page: window.location.pathname,
            time: new Date().toISOString()
          };
        }

        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(payload)
        });

        const res = await response.json();
        if (res && res.ok === true) {
          const finalName = (res.name || name).trim();
          safeSet(KEY_NAME, finalName);
          if (isGuestMode) {
            safeSet(KEY_IS_GUEST, "1");
          } else {
            safeRemove(KEY_IS_GUEST);
          }
          updateWidget();
          closeModal();
        } else if (isGuestMode) {
          nameInputEl.classList.add("is-error");
          errorEl.textContent = (res && (res.error || res.message)) || "Tên này đã được sử dụng hoặc là tài khoản khách đã đăng xuất.";
          nameInputEl.focus();
          nameInputEl.select();
        } else {
          passInputEl.classList.add("is-error");
          passErrorEl.textContent = (res && (res.error || res.message)) || "Sai mật khẩu!";
          passInputEl.focus();
          passInputEl.select();
        }
      } catch (err) {
        const targetInput = isGuestMode ? nameInputEl : passInputEl;
        const targetErr = isGuestMode ? errorEl : passErrorEl;
        targetInput.classList.add("is-error");
        targetErr.textContent = "Không thể kết nối máy chủ xác thực. Vui lòng thử lại.";
      } finally {
        submitBtnEl.disabled = false;
        submitBtnEl.textContent = "Vào ôn tập";
      }
    });

    return overlayEl;
  }

  function openModal(allowCancel) {
    buildModal();
    const user = getUser();
    canCloseCurrent = Boolean(allowCancel && user.name);

    if (typeof overlayEl._setAuthMode === "function") {
      overlayEl._setAuthMode(user.isGuest ? "guest" : "account");
    }

    nameInputEl.value = user.name;
    passInputEl.value = "";
    passInputEl.type = "password";
    if (eyeBtnEl) {
      eyeBtnEl.querySelector(".eye-open").style.display = "block";
      eyeBtnEl.querySelector(".eye-closed").style.display = "none";
      eyeBtnEl.title = "Hiện mật khẩu";
    }
    nameInputEl.classList.remove("is-error");
    passInputEl.classList.remove("is-error");
    errorEl.textContent = "";
    passErrorEl.textContent = "";
    submitBtnEl.disabled = false;
    submitBtnEl.textContent = "Vào ôn tập";
    cancelBtnEl.style.display = canCloseCurrent ? "inline-flex" : "none";

    prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    overlayEl.classList.add("is-open");

    setTimeout(function () {
      if (user.name && !user.isGuest) {
        passInputEl.focus();
      } else {
        nameInputEl.focus();
      }
    }, 60);
  }

  function closeModal() {
    if (!overlayEl) return;
    overlayEl.classList.remove("is-open");
    document.body.style.overflow = prevBodyOverflow || "";
  }

  function handleLogout() {
    const user = getUser();
    const confirmMsg = user.isGuest
      ? "Bạn đang dùng tài khoản Khách. Sau khi đăng xuất sẽ không thể đăng nhập lại bằng tên này. Bạn chắc chắn muốn thoát?"
      : "Bạn có chắc muốn đăng xuất?";

    if (!window.confirm(confirmMsg)) return;
    if (user.name) {
      sendUserLog("logout", user.name);
    }
    safeRemove(KEY_NAME);
    safeRemove(KEY_IS_GUEST);
    window.location.reload();
  }

  function resetUser() {
    safeRemove(KEY_NAME);
    safeRemove(KEY_IS_GUEST);
    updateWidget();
    openModal(false);
  }

  function init() {
    injectStyles();
    updateWidget();

    const user = getUser();
    if (!user.name) {
      openModal(false);
    }
  }

  function submitQuizResult(data) {
    const endpoint = (USER_LOG_SHEET_URL || "").trim();
    const name = safeGet(KEY_NAME);
    if (!endpoint || !name || !data) return;

    const payload = {
      event: "submit_quiz",
      name: name,
      subject: String(data.subject || ""),
      score: Number(data.score) || 0,
      durationSec: Math.max(0, Math.round(Number(data.durationSec) || 0)),
      time: new Date().toISOString()
    };

    try {
      fetch(endpoint, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }).catch(function () {});
    } catch (e) {}
  }

  window.submitQuizResult = submitQuizResult;
  window.logoutUser = handleLogout;

  window.HubAuth = {
    getUser: getUser,
    getSheetUrl: function () {
      return (USER_LOG_SHEET_URL || "").trim();
    },
    logoutUser: handleLogout,
    openModal: function () {
      openModal(Boolean(getUser().name));
    },
    resetUser: resetUser
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
