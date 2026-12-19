/* ==========================================================================
   Owner-Only Live Editor ("Owner Studio")
   --------------------------------------------------------------------------
   - Completely invisible to normal visitors.
   - Open the Owner Login modal with:
       * Keyboard shortcut: Ctrl + Shift + E  (or Cmd + Shift + E on Mac)
       * Triple-click on the footer copyright text
       * Adding ?owner to the page URL (e.g., index.html?owner)
   - Default Passcode: shreyash2026
     (Change OWNER_PASSCODE_HASH below using the "Change Passcode" button
      inside Owner Studio for permanent protection.)
   - Note on static HTML hosting:
     Saved drafts live in your browser's localStorage on your own device.
     Use "Export HTML" to download the updated .html file and replace the
     file in your website folder / GitHub repository so all visitors see it.
   ========================================================================== */

(() => {
  const OWNER_PASSCODE_HASH = "7c5b57055d5f3e2ebff78448df90f1ebbb70f1dc8a09ecefb260cdabc6fcb6a4";
  const CUSTOM_HASH_KEY = "portfolio-owner-custom-hash";
  const SESSION_KEY = "portfolio-owner-unlocked";
  const PHOTO_STORAGE_KEY = "portfolio-owner-photo";
  const PAGE_NAME = (window.location.pathname.split("/").pop() || "index.html").split("?")[0] || "index.html";
  const DRAFT_KEY = `portfolio-owner-draft:${PAGE_NAME}`;

  /* ---------- Pure JS SHA-256 (works on file://, http://, https://) ---------- */
  function sha256(str) {
    const utf8 = unescape(encodeURIComponent(str));
    const words = [];
    for (let i = 0; i < utf8.length; i++) {
      words[i >> 2] |= utf8.charCodeAt(i) << (24 - (i % 4) * 8);
    }
    const bitLen = utf8.length * 8;
    words[bitLen >> 5] |= 0x80 << (24 - (bitLen % 32));
    words[((bitLen + 64 >> 9) << 4) + 15] = bitLen;

    const K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    let H = [
      0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
      0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
    ];
    const rotr = (n, x) => (x >>> n) | (x << (32 - n));
    const add = (a, b) => (a + b) | 0;

    for (let i = 0; i < words.length; i += 16) {
      const W = new Array(64);
      for (let t = 0; t < 16; t++) W[t] = words[i + t] | 0;
      for (let t = 16; t < 64; t++) {
        const s0 = rotr(7, W[t - 15]) ^ rotr(18, W[t - 15]) ^ (W[t - 15] >>> 3);
        const s1 = rotr(17, W[t - 2]) ^ rotr(19, W[t - 2]) ^ (W[t - 2] >>> 10);
        W[t] = add(add(W[t - 16], s0), add(W[t - 7], s1));
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let t = 0; t < 64; t++) {
        const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
        const ch = (e & f) ^ (~e & g);
        const temp1 = add(add(add(h, S1), add(ch, K[t])), W[t]);
        const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = add(S0, maj);
        h = g; g = f; f = e; e = add(d, temp1);
        d = c; c = b; b = a; a = add(temp1, temp2);
      }
      H = [add(H[0], a), add(H[1], b), add(H[2], c), add(H[3], d), add(H[4], e), add(H[5], f), add(H[6], g), add(H[7], h)];
    }
    return H.map((x) => (x >>> 0).toString(16).padStart(8, "0")).join("");
  }

  function getActiveHash() {
    return localStorage.getItem(CUSTOM_HASH_KEY) || OWNER_PASSCODE_HASH;
  }

  /* ---------- Toast ---------- */
  function notify(msg) {
    let toast = document.querySelector(".toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "toast";
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(window.__ownerToastTimer);
    window.__ownerToastTimer = setTimeout(() => toast.classList.remove("show"), 3000);
  }

  /* ---------- Discover Stable Editable Elements ---------- */
  function getEditableTargets() {
    const selectors = [
      "main h1", "main h2", "main h3", "main h4",
      "main p", "main li",
      ".hero-desc", ".section-subtitle", ".stat-value", ".stat-label",
      ".resume-mini-meta", ".resume-date", ".resume-org",
      ".contact-card-label", ".contact-card-value",
      ".tag", ".skill-label span:first-child",
      ".footer-bottom span"
    ];
    const seen = new Set();
    const list = [];
    document.querySelectorAll(selectors.join(",")).forEach((el) => {
      if (seen.has(el)) return;
      if (el.closest(".owner-studio-ui")) return;
      if (el.querySelector("svg, button, input, textarea, select, pre, code")) return;
      if (!el.textContent.trim()) return;
      seen.add(el);
      list.push(el);
    });
    return list;
  }

  function assignEditIds(targets) {
    targets.forEach((el, idx) => {
      if (!el.dataset.editId) {
        el.dataset.editId = `ed-${idx}`;
      }
    });
  }

  /* ---------- Apply Saved Local Drafts on Load ---------- */
  function applySavedEdits() {
    const targets = getEditableTargets();
    assignEditIds(targets);

    const savedPhoto = localStorage.getItem(PHOTO_STORAGE_KEY);
    if (savedPhoto) {
      document.querySelectorAll('img[src*="profile.jpg"]').forEach((img) => {
        img.src = savedPhoto;
      });
    }

    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return;
    try {
      const data = JSON.parse(raw);
      if (data.text) {
        targets.forEach((el) => {
          const val = data.text[el.dataset.editId];
          if (typeof val === "string") el.innerHTML = val;
        });
      }
      if (data.links) {
        document.querySelectorAll("a[data-link-id]").forEach((a) => {
          const href = data.links[a.dataset.linkId];
          if (href) a.setAttribute("href", href);
        });
      }
    } catch (_) {
      /* Ignore corrupt draft */
    }
  }

  function tagLinks() {
    document.querySelectorAll("main a[href]").forEach((a, idx) => {
      if (!a.dataset.linkId) a.dataset.linkId = `lnk-${idx}`;
    });
  }

  /* ---------- Inject Scoped Owner UI Styles ---------- */
  function injectOwnerStyles() {
    if (document.getElementById("owner-studio-styles")) return;
    const style = document.createElement("style");
    style.id = "owner-studio-styles";
    style.textContent = `
      body.owner-editing [data-edit-id] {
        outline: 1.5px dashed rgba(56, 189, 248, 0.38);
        outline-offset: 4px;
        border-radius: 6px;
        transition: outline-color 0.2s ease, background-color 0.2s ease;
        cursor: text;
      }
      body.owner-editing [data-edit-id]:hover {
        outline-color: #38bdf8;
        background: rgba(56, 189, 248, 0.06);
      }
      body.owner-editing [data-edit-id]:focus {
        outline: 2px solid #34d399;
        background: rgba(52, 211, 153, 0.09);
      }
      .owner-bar {
        position: fixed;
        bottom: 18px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 2000;
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
        padding: 10px 14px;
        max-width: calc(100vw - 24px);
        background: rgba(7, 11, 22, 0.94);
        border: 1px solid rgba(56, 189, 248, 0.45);
        border-radius: 18px;
        box-shadow: 0 22px 55px rgba(0, 0, 0, 0.72), 0 0 26px rgba(56, 189, 248, 0.22);
        backdrop-filter: blur(16px);
        color: #f1f5f9;
        font-family: Inter, system-ui, sans-serif;
        font-size: 0.84rem;
      }
      .owner-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 5px 10px;
        border-radius: 999px;
        background: rgba(52, 211, 153, 0.14);
        color: #34d399;
        font-weight: 600;
        font-size: 0.78rem;
      }
      .owner-btn {
        border: 1px solid rgba(148, 163, 184, 0.24);
        background: rgba(30, 41, 59, 0.85);
        color: #e2e8f0;
        padding: 7px 12px;
        border-radius: 10px;
        font-size: 0.8rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s ease;
      }
      .owner-btn:hover {
        border-color: #38bdf8;
        color: #38bdf8;
      }
      .owner-btn--primary {
        background: linear-gradient(135deg, #38bdf8, #818cf8);
        color: #04101d;
        border-color: transparent;
      }
      .owner-btn--primary:hover {
        color: #04101d;
        filter: brightness(1.08);
      }
      .owner-btn--danger:hover {
        border-color: #f87171;
        color: #f87171;
      }
      .owner-modal-backdrop {
        position: fixed;
        inset: 0;
        z-index: 2100;
        background: rgba(2, 6, 23, 0.8);
        backdrop-filter: blur(8px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
      }
      .owner-modal {
        width: 100%;
        max-width: 420px;
        background: #0f172a;
        border: 1px solid rgba(56, 189, 248, 0.4);
        border-radius: 20px;
        padding: 28px;
        color: #f1f5f9;
        box-shadow: 0 28px 65px rgba(0, 0, 0, 0.75);
      }
      .owner-modal h3 {
        font-family: "Space Grotesk", sans-serif;
        font-size: 1.35rem;
        margin-bottom: 6px;
      }
      .owner-modal p {
        color: #94a3b8;
        font-size: 0.9rem;
        margin-bottom: 18px;
      }
      .owner-input {
        width: 100%;
        padding: 12px 14px;
        border-radius: 12px;
        border: 1px solid rgba(148, 163, 184, 0.25);
        background: #070a12;
        color: #f8fafc;
        font-size: 0.95rem;
        margin-bottom: 12px;
        outline: none;
      }
      .owner-input:focus {
        border-color: #38bdf8;
      }
      .owner-error {
        color: #f87171;
        font-size: 0.84rem;
        min-height: 1.2em;
        margin-bottom: 12px;
      }
      @media print {
        .owner-studio-ui { display: none !important; }
      }
    `;
    document.head.appendChild(style);
  }

  /* ---------- Owner Login Modal ---------- */
  function openLoginModal() {
    if (sessionStorage.getItem(SESSION_KEY) === "1") {
      enableOwnerMode();
      return;
    }
    injectOwnerStyles();
    if (document.getElementById("owner-login-backdrop")) return;

    const backdrop = document.createElement("div");
    backdrop.id = "owner-login-backdrop";
    backdrop.className = "owner-modal-backdrop owner-studio-ui";
    backdrop.innerHTML = `
      <div class="owner-modal" role="dialog" aria-modal="true" aria-labelledby="owner-login-title">
        <h3 id="owner-login-title">Owner Access Only</h3>
        <p>Enter your owner passcode to unlock inline editing for Shreyash Potne&rsquo;s portfolio.</p>
        <form id="owner-login-form">
          <input type="password" id="owner-pass-input" class="owner-input" placeholder="Enter owner passcode" autocomplete="current-password" required>
          <div id="owner-login-error" class="owner-error"></div>
          <div style="display:flex; gap:10px; justify-content:flex-end;">
            <button type="button" class="owner-btn" id="owner-cancel-btn">Cancel</button>
            <button type="submit" class="owner-btn owner-btn--primary">Unlock Editor</button>
          </div>
        </form>
      </div>
    `;
    document.body.appendChild(backdrop);

    const input = backdrop.querySelector("#owner-pass-input");
    const err = backdrop.querySelector("#owner-login-error");
    input.focus();

    const close = () => backdrop.remove();
    backdrop.querySelector("#owner-cancel-btn").addEventListener("click", close);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) close();
    });

    backdrop.querySelector("#owner-login-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const attempt = input.value;
      if (sha256(attempt) === getActiveHash()) {
        sessionStorage.setItem(SESSION_KEY, "1");
        close();
        enableOwnerMode();
        notify("Owner Studio unlocked! Click any highlighted text to edit.");
      } else {
        err.textContent = "Incorrect passcode. Access denied.";
        input.select();
      }
    });
  }

  /* ---------- Owner Studio Mode ---------- */
  let ownerActive = false;

  function saveDraft() {
    const targets = getEditableTargets();
    const text = {};
    targets.forEach((el) => {
      text[el.dataset.editId] = el.innerHTML;
    });
    const links = {};
    document.querySelectorAll("main a[data-link-id]").forEach((a) => {
      links[a.dataset.linkId] = a.getAttribute("href");
    });
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ text, links, updatedAt: Date.now() }));
    notify(`Saved edits for ${PAGE_NAME} in this browser.`);
  }

  function exportCleanHtml() {
    saveDraft();
    const clone = document.documentElement.cloneNode(true);

    clone.querySelectorAll(".owner-studio-ui, #owner-studio-styles, .toast").forEach((el) => el.remove());
    clone.querySelector("body")?.classList.remove("owner-editing", "page-enter");

    clone.querySelectorAll("[contenteditable]").forEach((el) => el.removeAttribute("contenteditable"));
    clone.querySelectorAll("[data-edit-id]").forEach((el) => el.removeAttribute("data-edit-id"));
    clone.querySelectorAll("[data-link-id]").forEach((el) => el.removeAttribute("data-link-id"));

    // Reset runtime animation artifacts so exported HTML loads fresh for visitors
    clone.querySelectorAll(".reveal").forEach((el) => el.classList.remove("is-visible"));
    clone.querySelectorAll(".card-interactive").forEach((el) => { el.style.transform = ""; });
    clone.querySelectorAll(".skill-fill").forEach((el) => { el.style.width = ""; });
    clone.querySelectorAll(".ring-progress").forEach((el) => {
      el.style.strokeDasharray = "";
      el.style.strokeDashoffset = "";
    });
    const quoteDots = clone.querySelector("#quote-dots");
    if (quoteDots) quoteDots.innerHTML = "";
    const progress = clone.querySelector(".scroll-progress");
    if (progress) progress.style.width = "";
    const header = clone.querySelector(".site-header");
    if (header) header.classList.remove("scrolled");

    const htmlString = "<!DOCTYPE html>\n" + clone.outerHTML;
    const blob = new Blob([htmlString], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = PAGE_NAME;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    notify(`Exported ${PAGE_NAME}! Replace the file in your folder to publish.`);
  }

  function openChangePasscodeModal() {
    const backdrop = document.createElement("div");
    backdrop.className = "owner-modal-backdrop owner-studio-ui";
    backdrop.innerHTML = `
      <div class="owner-modal" role="dialog" aria-modal="true">
        <h3>Change Owner Passcode</h3>
        <p>Set a new passcode. This saves immediately for your browser and generates the SHA-256 hash to paste into <code>assets/js/owner-edit.js</code>.</p>
        <form id="change-pass-form">
          <input type="password" id="new-pass-1" class="owner-input" placeholder="New passcode (min 6 chars)" minlength="6" required>
          <input type="password" id="new-pass-2" class="owner-input" placeholder="Confirm new passcode" minlength="6" required>
          <div id="change-pass-msg" class="owner-error"></div>
          <div style="display:flex; gap:10px; justify-content:flex-end;">
            <button type="button" class="owner-btn" id="cp-cancel">Close</button>
            <button type="submit" class="owner-btn owner-btn--primary">Update Passcode</button>
          </div>
        </form>
      </div>
    `;
    document.body.appendChild(backdrop);
    backdrop.querySelector("#cp-cancel").addEventListener("click", () => backdrop.remove());
    backdrop.querySelector("#change-pass-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const p1 = backdrop.querySelector("#new-pass-1").value;
      const p2 = backdrop.querySelector("#new-pass-2").value;
      const msg = backdrop.querySelector("#change-pass-msg");
      if (p1 !== p2) {
        msg.textContent = "Passcodes do not match.";
        return;
      }
      const newHash = sha256(p1);
      localStorage.setItem(CUSTOM_HASH_KEY, newHash);
      navigator.clipboard?.writeText(newHash).catch(() => {});
      backdrop.remove();
      notify("Passcode updated! New SHA-256 hash copied to clipboard.");
    });
  }

  function disableOwnerMode() {
    ownerActive = false;
    sessionStorage.removeItem(SESSION_KEY);
    document.body.classList.remove("owner-editing");
    getEditableTargets().forEach((el) => el.removeAttribute("contenteditable"));
    document.querySelectorAll(".owner-bar").forEach((el) => el.remove());
    notify("Owner Studio locked.");
  }

  function enableOwnerMode() {
    if (ownerActive) return;
    ownerActive = true;
    injectOwnerStyles();
    document.body.classList.add("owner-editing");

    const targets = getEditableTargets();
    assignEditIds(targets);
    targets.forEach((el) => {
      el.setAttribute("contenteditable", "true");
    });

    if (document.querySelector(".owner-bar")) return;
    const bar = document.createElement("div");
    bar.className = "owner-bar owner-studio-ui";
    bar.innerHTML = `
      <span class="owner-pill">&#9998; Owner Mode</span>
      <button type="button" class="owner-btn owner-btn--primary" id="owner-save-btn">Save Draft</button>
      <button type="button" class="owner-btn" id="owner-export-btn" title="Download updated HTML file">Export HTML</button>
      <button type="button" class="owner-btn" id="owner-photo-btn">Change Photo</button>
      <button type="button" class="owner-btn" id="owner-pass-btn">Passcode</button>
      <button type="button" class="owner-btn owner-btn--danger" id="owner-reset-btn">Reset Page</button>
      <button type="button" class="owner-btn" id="owner-lock-btn">Lock</button>
      <input type="file" id="owner-photo-input" accept="image/*" style="display:none;">
    `;
    document.body.appendChild(bar);

    bar.querySelector("#owner-save-btn").addEventListener("click", saveDraft);
    bar.querySelector("#owner-export-btn").addEventListener("click", exportCleanHtml);
    bar.querySelector("#owner-pass-btn").addEventListener("click", openChangePasscodeModal);
    bar.querySelector("#owner-lock-btn").addEventListener("click", disableOwnerMode);

    bar.querySelector("#owner-reset-btn").addEventListener("click", () => {
      if (confirm(`Reset all saved browser edits on ${PAGE_NAME} back to the original file?`)) {
        localStorage.removeItem(DRAFT_KEY);
        window.location.reload();
      }
    });

    const photoInput = bar.querySelector("#owner-photo-input");
    bar.querySelector("#owner-photo-btn").addEventListener("click", () => photoInput.click());
    photoInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result);
        try {
          localStorage.setItem(PHOTO_STORAGE_KEY, result);
        } catch (_) {
          notify("Image is large for browser cache, but you can Export HTML now!");
        }
        document.querySelectorAll('img[src*="profile.jpg"], img[src^="data:image/"]').forEach((img) => {
          img.src = result;
        });
        notify("Profile photo updated!");
      };
      reader.readAsDataURL(file);
    });
  }

  /* ---------- Edit Links Safely While in Owner Mode ---------- */
  document.addEventListener("click", (e) => {
    if (!ownerActive) return;
    const link = e.target.closest("main a[href]");
    if (!link) return;
    if (e.altKey) {
      e.preventDefault();
      const nextHref = prompt("Edit link URL (href):", link.getAttribute("href") || "");
      if (nextHref !== null && nextHref.trim()) {
        link.setAttribute("href", nextHref.trim());
        notify("Link URL updated! Click Save Draft or Export HTML.");
      }
    } else if (e.target.closest("[contenteditable='true']")) {
      e.preventDefault();
    }
  });

  /* ---------- Hidden Access Triggers (Invisible to Visitors) ---------- */
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "e") {
      e.preventDefault();
      openLoginModal();
    }
  });

  let footerClicks = 0;
  let footerTimer = null;
  document.querySelector(".footer-bottom")?.addEventListener("click", () => {
    footerClicks++;
    clearTimeout(footerTimer);
    footerTimer = setTimeout(() => { footerClicks = 0; }, 650);
    if (footerClicks >= 3) {
      footerClicks = 0;
      openLoginModal();
    }
  });

  /* ---------- Initialize ---------- */
  tagLinks();
  applySavedEdits();

  if (sessionStorage.getItem(SESSION_KEY) === "1") {
    enableOwnerMode();
  } else if (new URLSearchParams(window.location.search).has("owner")) {
    openLoginModal();
  }
})();
