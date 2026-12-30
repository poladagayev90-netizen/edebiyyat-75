(() => {
  "use strict";

  // Konfiqurasiya: WhatsApp nömrəsini (məs. "994501234567") əlavə etsəniz birbaşa sizə açılar
  const WA_NUMBER = "";
  const APP_VERSION = "2.0.0";
  const PREFIX = "adu75:";

  const ICONS = {
    back: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>',
    moon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    sun: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>',
    info: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
    search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    lock: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    chev: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
    spark: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    image: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>',
    sidebar: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/></svg>',
  };

  const RULE_AZ = { DOVR: "DÖVR", YAZICI: "YAZIÇI", ESER: "ƏSƏR" };
  const FONT_SIZES = [16, 18, 20, 22];

  const state = {
    index: null,
    free: {},
    classic: null,
    unlocked: {},
    related: {},
    glossary: {},
    visuals: {},
    edition: localStorage.getItem(PREFIX + "edition") || "new",     // new | classic
    nick: localStorage.getItem(PREFIX + "nick") || "",
    nickDone: localStorage.getItem(PREFIX + "nickDone") === "1",
    notrack: localStorage.getItem(PREFIX + "notrack") === "1",
    glossTracked: false,
    read: new Set(loadJSON("read", [])),
    last: Number(localStorage.getItem(PREFIX + "last") || 0),
    fontIdx: Number(localStorage.getItem(PREFIX + "font") || 1),
    theme: localStorage.getItem(PREFIX + "theme") || "light",
    styleMode: localStorage.getItem(PREFIX + "style") || "ac",     // ac | ez | facts
    sizeMode: localStorage.getItem(PREFIX + "size") || "ext",      // norm | ext
    examNight: localStorage.getItem(PREFIX + "examNight") === "1",
    visualsOn: localStorage.getItem(PREFIX + "visuals") !== "0",
    sideHidden: localStorage.getItem(PREFIX + "sideHidden") === "1",
    hintClosed: localStorage.getItem(PREFIX + "hintClosed") === "1",
    lic: localStorage.getItem(PREFIX + "lic") || "",
    search: "",
    filter: "ALL",
    collapsed: new Set(),
    deferredPrompt: null,
    pendingUnlockId: null,
  };

  const $app = document.getElementById("app");
  const $pop = document.getElementById("gloss-pop");
  const $popWord = document.getElementById("gloss-word");
  const $popBadge = document.getElementById("gloss-badge");
  const $popDef = document.getElementById("gloss-def");
  const $popSpeak = document.getElementById("gloss-speak");
  const $popClose = document.getElementById("gloss-close");

  function loadJSON(key, fallback) {
    try { return JSON.parse(localStorage.getItem(PREFIX + key) || "null") ?? fallback; }
    catch { return fallback; }
  }
  function saveJSON(key, val) {
    try { localStorage.setItem(PREFIX + key, JSON.stringify(val)); } catch {}
  }

  function normAZ(s) {
    return (s || "")
      .toLowerCase()
      .replace(/ə/g, "e").replace(/ç/g, "c").replace(/ş/g, "s")
      .replace(/ı/g, "i").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ğ/g, "g");
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    const meta = document.getElementById("meta-theme");
    if (meta) meta.setAttribute("content", state.theme === "dark" ? "#14120F" : "#FBF9F4");
    localStorage.setItem(PREFIX + "theme", state.theme);
  }

  function applyFont() {
    const px = FONT_SIZES[Math.max(0, Math.min(FONT_SIZES.length - 1, state.fontIdx))];
    document.documentElement.style.setProperty("--read-size", px + "px");
    localStorage.setItem(PREFIX + "font", String(state.fontIdx));
  }

  function b64ToBytes(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function bytesToB64(bytes) {
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  async function sha256Hex(str) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  async function decryptLockedWithMaster(masterKeyBytes) {
    const res = await fetch("./data/locked.bin");
    if (!res.ok) throw new Error("locked.bin yüklənmədi");
    const raw = new Uint8Array(await res.arrayBuffer());
    const iv = raw.slice(0, 12);
    const ct = raw.slice(12);
    const key = await crypto.subtle.importKey("raw", masterKeyBytes, { name: "AES-GCM" }, false, ["decrypt"]);
    const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ct);
    const json = JSON.parse(new TextDecoder().decode(pt));
    state.unlocked = json;
  }

  async function unlockWithCode(rawCode) {
    const norm = normAZ(rawCode).replace(/[^a-z0-9]/g, "").toUpperCase();
    if (norm.length < 4) throw new Error("Giriş kodunu düzgün daxil edin.");
    const lookup = (await sha256Hex(norm + ":adu75")).slice(0, 12);
    const kRes = await fetch("./data/keys.json");
    const kData = await kRes.json();
    const entry = kData.keys.find((e) => e.h === lookup);
    if (!entry) throw new Error("Kod yanlışdır. Zəhmət olmasa yoxlayıb yenidən daxil edin.");

    const baseKey = await crypto.subtle.importKey("raw", new TextEncoder().encode(norm), "PBKDF2", false, ["deriveKey"]);
    const kek = await crypto.subtle.deriveKey(
      { name: "PBKDF2", salt: b64ToBytes(entry.s), iterations: kData.iters, hash: "SHA-256" },
      baseKey,
      { name: "AES-GCM", length: 256 },
      false,
      ["decrypt"]
    );
    const mkBuf = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: b64ToBytes(entry.i), additionalData: new TextEncoder().encode(entry.l) },
      kek,
      b64ToBytes(entry.w)
    );
    const mkBytes = new Uint8Array(mkBuf);
    await decryptLockedWithMaster(mkBytes);
    localStorage.setItem(PREFIX + "mk", bytesToB64(mkBytes));
    localStorage.setItem(PREFIX + "lic", entry.l);
    state.lic = entry.l;
    return entry.l;
  }

  async function restoreUnlockIfSaved() {
    const saved = localStorage.getItem(PREFIX + "mk");
    if (!saved) return;
    try {
      await decryptLockedWithMaster(b64ToBytes(saved));
    } catch {
      localStorage.removeItem(PREFIX + "mk");
      localStorage.removeItem(PREFIX + "lic");
      state.lic = "";
    }
  }

  function isUnlocked() {
    return Object.keys(state.unlocked).length > 0;
  }

  function getQuestion(id) {
    const k = String(id);
    if (state.edition === "classic" && state.classic && state.classic[k]) {
      return state.classic[k];
    }
    return state.free[k] || state.unlocked[k] || null;
  }

  async function switchEdition(target) {
    if (target === "classic" && !state.classic) {
      try {
        const res = await fetch("./data/classic.json");
        if (res.ok) state.classic = await res.json();
      } catch {}
    }
    state.edition = (target === "classic" && state.classic) ? "classic" : "new";
    localStorage.setItem(PREFIX + "edition", state.edition);
    if (state.edition === "classic") trackEvent("/edebiyyat-75/event/switch-classic", "Köhnə versiyaya keçid");
    route();
  }

  /* ---------- Double-Tap / Double-Click Word Glossary ---------- */
  function lookupWord(rawWord, currentQ) {
    const cleaned = (rawWord || "").replace(/^[^a-zA-Z'-]+|[^a-zA-Z'-]+$/g, "");
    if (!cleaned || cleaned.length < 2) return null;
    const low = cleaned.toLowerCase();

    // Check current question's own vocab first (including multi-word matches)
    if (currentQ && currentQ.vocab) {
      for (const [enW, azW] of currentQ.vocab) {
        const el = enW.toLowerCase();
        if (el === low || el.split(/\s+/).includes(low)) {
          return { t: enW, az: azW, exam: true };
        }
      }
    }

    // Try exact + comprehensive morphological stems in unified 674-term offline glossary
    const candidates = [low];
    if (low.endsWith("ies") && low.length > 4) candidates.push(low.slice(0, -3) + "y");
    if (low.endsWith("ied") && low.length > 4) candidates.push(low.slice(0, -3) + "y");
    if (low.endsWith("es") && low.length > 4) candidates.push(low.slice(0, -2));
    if (low.endsWith("s") && low.length > 3) candidates.push(low.slice(0, -1));
    if (low.endsWith("ed") && low.length > 4) { candidates.push(low.slice(0, -2)); candidates.push(low.slice(0, -1)); }
    if (low.endsWith("ing") && low.length > 5) { candidates.push(low.slice(0, -3)); candidates.push(low.slice(0, -3) + "e"); }
    if (low.endsWith("ly") && low.length > 4) candidates.push(low.slice(0, -2));
    if (low.endsWith("ness") && low.length > 6) candidates.push(low.slice(0, -4));
    if (low.endsWith("er") && low.length > 4) { candidates.push(low.slice(0, -2)); candidates.push(low.slice(0, -1)); }
    if (low.endsWith("est") && low.length > 5) { candidates.push(low.slice(0, -3)); candidates.push(low.slice(0, -2)); }

    for (const c of candidates) {
      if (state.glossary[c]) return state.glossary[c];
    }

    // Check localStorage cache of previously live-translated words
    const cachedTr = localStorage.getItem(PREFIX + "tr:" + low);
    if (cachedTr) {
      return { t: cleaned, az: cachedTr, exam: false, live: true };
    }

    // Multi-word glossary fallback
    for (const k of Object.keys(state.glossary)) {
      if (k.includes(" ") && k.split(/\s+/).includes(low) && low.length >= 4) {
        return state.glossary[k];
      }
    }
    return { t: cleaned, az: "Tərcümə olunur…", exam: false, needsFetch: true, key: low };
  }

  let currentSpokenWord = "";
  let activeLookupId = 0;
  function showPopover(entry) {
    if (!entry) return;
    currentSpokenWord = entry.t;
    $popWord.textContent = entry.t;
    $popDef.textContent = entry.az;
    $popBadge.hidden = !entry.exam;
    if (entry.exam) $popBadge.textContent = "İmtahan termini";
    $pop.hidden = false;

    if (entry.needsFetch) {
      const reqId = ++activeLookupId;
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 4000);
      fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(entry.t)}&langpair=en|az`, { signal: ctrl.signal })
        .then((r) => r.json())
        .then((data) => {
          clearTimeout(timer);
          if (reqId !== activeLookupId) return;
          const tr = (data && data.responseData && data.responseData.translatedText || "").trim();
          if (tr && tr.toLowerCase() !== entry.t.toLowerCase() && !tr.includes("MYMEMORY WARNING")) {
            const cleanTr = tr.replace(/\.$/, "");
            try { localStorage.setItem(PREFIX + "tr:" + entry.key, cleanTr); } catch {}
            $popDef.textContent = cleanTr;
          } else {
            $popDef.textContent = "Bu söz üçün əlavə qeyd tapılmadı — yuxarıdakı səs düyməsi ilə tələffüzünü dinləyə bilərsiniz.";
          }
        })
        .catch(() => {
          clearTimeout(timer);
          if (reqId !== activeLookupId) return;
          $popDef.textContent = "Oflayn rejimdə bu sözün tərcüməsi yoxdur — internetə qoşulanda avtomatik tərcümə olunacaq.";
        });
    }
  }
  function hidePopover() { $pop.hidden = true; }

  $popClose.addEventListener("click", hidePopover);
  $popSpeak.addEventListener("click", () => {
    if (!currentSpokenWord || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(currentSpokenWord);
      u.lang = "en-GB";
      u.rate = 0.92;
      window.speechSynthesis.speak(u);
    } catch {}
  });
  document.addEventListener("click", (e) => {
    if (!$pop.hidden && !$pop.contains(e.target) && !e.target.closest(".article-body")) {
      hidePopover();
    }
  });

  function extractWordAtPoint(x, y) {
    let range = null;
    if (document.caretRangeFromPoint) range = document.caretRangeFromPoint(x, y);
    else if (document.caretPositionFromPoint) {
      const pos = document.caretPositionFromPoint(x, y);
      if (pos) { range = document.createRange(); range.setStart(pos.offsetNode, pos.offset); }
    }
    if (!range || range.startContainer.nodeType !== 3) return "";
    const text = range.startContainer.textContent || "";
    let s = range.startOffset, e = range.startOffset;
    while (s > 0 && /[a-zA-Z'-]/.test(text[s - 1])) s--;
    while (e < text.length && /[a-zA-Z'-]/.test(text[e])) e++;
    return text.slice(s, e);
  }

  function buildDesktopSidebar(activeId) {
    const all = state.index.questions;
    const doneCount = state.read.size;
    const pct = Math.round((doneCount / all.length) * 100);
    const unlockedAll = isUnlocked();
    const qNorm = normAZ(state.search.trim());

    let listHtml = "";
    for (const sec of state.index.sections) {
      const items = all.filter((item) => {
        if (item.sec !== sec.code) return false;
        if (!qNorm) return true;
        return normAZ(`${item.id} ${item.en} ${item.az} ${RULE_AZ[item.rule]}`).includes(qNorm);
      });
      if (!items.length) continue;
      listHtml += `<div class="desk-sec-lbl">Bölmə ${esc(sec.num)} · ${esc(sec.az)}</div>`;
      listHtml += items.map((item) => {
        const canOpen = item.free || unlockedAll;
        const done = state.read.has(item.id);
        const ico = done ? '<span class="desk-q-ico done">✓</span>' : (!canOpen ? '<span class="desk-q-ico">🔒</span>' : '');
        return `<a class="desk-q-link ${item.id === activeId ? "active" : ""}" href="${canOpen ? "#/q/" + item.id : "#/unlock?next=" + item.id}">
          <span class="desk-q-num">${String(item.id).padStart(2, "0")}.</span>
          <span class="desk-q-txt">${esc(item.en)}</span>
          ${ico}
        </a>`;
      }).join("");
    }

    return `
      <aside class="desk-sidebar">
        <div class="desk-side-head">
          <div class="head-row">
            <a href="#/">
              <div class="brand-kicker">ADU · 2026/2027 · 75/75 AÇIQ</div>
              <div class="brand-title">Ədəbiyyat 75</div>
            </a>
            <a class="icon-btn" href="#/about" title="Haqqında">${ICONS.info}</a>
          </div>
          <div class="prog-wrap" style="margin-top:10px;">
            <div class="prog-meta"><span><b>${doneCount}/75</b> (${pct}%)</span><span>Tam açıq</span></div>
            <div class="prog-track"><div class="prog-fill" style="width:${pct}%"></div></div>
          </div>
        </div>
        <div class="desk-side-search">
          <div class="search-box">
            <span class="search-ico">${ICONS.search}</span>
            <input id="desk-search" class="search-input" type="search" placeholder="Sual axtar…" value="${esc(state.search)}" autocomplete="off">
          </div>
        </div>
        <div class="desk-side-list" id="desk-side-list">${listHtml || '<div class="empty-state" style="padding:20px;">Tapılmadı</div>'}</div>
      </aside>`;
  }

  function wireDesktopSidebar(activeId, rerender) {
    const $ds = document.getElementById("desk-search");
    if ($ds) {
      $ds.oninput = (e) => {
        state.search = e.target.value;
        const pos = $ds.selectionStart;
        rerender();
        const $ds2 = document.getElementById("desk-search");
        if ($ds2) { $ds2.focus(); $ds2.setSelectionRange(pos, pos); }
      };
    }
    const $act = document.querySelector(".desk-q-link.active");
    if ($act) $act.scrollIntoView({ block: "nearest" });
  }

  /* ---------- Views ---------- */
  function renderHome() {
    $app.classList.remove("has-desk");
    hidePopover();
    const all = state.index.questions;
    const doneCount = state.read.size;
    const pct = Math.round((doneCount / all.length) * 100);
    const unlockedAll = isUnlocked();
    const qNorm = normAZ(state.search.trim());

    const matchesSearch = (item) => {
      if (state.filter === "UNREAD" && state.read.has(item.id)) return false;
      if (["DOVR", "YAZICI", "ESER"].includes(state.filter) && item.rule !== state.filter) return false;
      if (!qNorm) return true;
      const hay = normAZ(`${item.id} ${item.en} ${item.az} ${RULE_AZ[item.rule]}`);
      if (hay.includes(qNorm)) return true;
      // Search inside <mark> facts if question is accessible
      const fullQ = getQuestion(item.id);
      if (fullQ && fullQ.facts) {
        const factHay = normAZ(fullQ.facts.map((f) => f.items.join(" ")).join(" "));
        if (factHay.includes(qNorm)) return true;
      }
      return false;
    };

    const resumeItem = state.last ? all.find((x) => x.id === state.last) : null;
    const resumeHtml = resumeItem ? `
      <a class="resume-card" href="#/q/${resumeItem.id}">
        <div>
          <div class="resume-lbl">Davam et</div>
          <div class="resume-title">${String(resumeItem.id).padStart(2, "0")}. ${esc(resumeItem.en)}</div>
        </div>
        <span class="resume-go">Aç →</span>
      </a>` : "";

    let groupsHtml = "";
    let totalShown = 0;
    for (const sec of state.index.sections) {
      const items = all.filter((x) => x.sec === sec.code && matchesSearch(x));
      if (!items.length) continue;
      totalShown += items.length;
      const secDone = items.filter((x) => state.read.has(x.id)).length;
      const isCol = !qNorm && state.collapsed.has(sec.code);
      const rows = items.map((item) => {
        const canOpen = item.free || unlockedAll;
        const done = state.read.has(item.id);
        const stHtml = done
          ? `<span class="q-item-st done" title="Oxunub">${ICONS.check}</span>`
          : (!canOpen ? `<span class="q-item-st" title="Kilidli">${ICONS.lock}</span>` : `<span class="q-item-st"></span>`);
        const freeBadge = item.free && !unlockedAll ? `<span class="free-tag">NÜMUNƏ</span>` : "";
        return `
          <a class="q-item" href="${canOpen ? "#/q/" + item.id : "#/unlock?next=" + item.id}">
            <span class="q-item-num">${String(item.id).padStart(2, "0")}.</span>
            <div class="q-item-main">
              <div class="q-item-en">${esc(item.en)}</div>
              <div class="q-item-meta">
                <span class="rule-tag">${RULE_AZ[item.rule]}</span>
                ${freeBadge}
              </div>
            </div>
            ${stHtml}
          </a>`;
      }).join("");

      groupsHtml += `
        <section class="era-group ${isCol ? "collapsed" : ""}" data-sec="${sec.code}">
          <button class="era-head" type="button" data-toggle-sec="${sec.code}">
            <div>
              <div class="era-title">Bölmə ${esc(sec.num)} · ${esc(sec.az)}</div>
              <div class="era-sub">Suallar ${esc(sec.range)}</div>
            </div>
            <div class="era-right">
              <span>${secDone}/${items.length}</span>
              <span class="era-chev">${ICONS.chev}</span>
            </div>
          </button>
          <div class="era-body">${rows}</div>
        </section>`;
    }

    if (!totalShown) {
      groupsHtml = `<div class="empty-state">Axtarışa uyğun sual tapılmadı.</div>`;
    }

    const filters = [
      ["ALL", "Hamısı"],
      ["DOVR", "DÖVR"],
      ["YAZICI", "YAZIÇI"],
      ["ESER", "ƏSƏR"],
      ["UNREAD", "Oxunmamış"],
    ].map(([k, lbl]) => `<button class="chip ${state.filter === k ? "active" : ""}" type="button" data-filter="${k}">${lbl}</button>`).join("");

    $app.innerHTML = `
      <header class="home-head">
        <div class="head-row">
          <div>
            <div class="brand-kicker">ADU · 2026/2027 · TAM AÇIQ (75/75)</div>
            <h1 class="brand-title">English &amp; American Literature</h1>
          </div>
          <div class="head-tools">
            <button class="icon-btn" id="btn-theme" type="button" aria-label="Mövzu">${state.theme === "dark" ? ICONS.sun : ICONS.moon}</button>
            <a class="icon-btn" href="#/about" aria-label="Haqqında">${ICONS.info}</a>
          </div>
        </div>
        <div class="prog-wrap">
          <div class="prog-meta">
            <span>${state.nick ? `<b>Salam, ${esc(state.nick)}</b> · ` : ""}<b>${doneCount} / 75</b> oxundu (${pct}%)</span>
            <span>${state.notrack ? "İzlənmə bağlıdır" : "Bütün suallar açıqdır"}</span>
          </div>
          <div class="prog-track"><div class="prog-fill" style="width:${pct}%"></div></div>
        </div>
      </header>
      ${state.edition === "classic" ? `
      <div class="ed-old-banner">
        <span>Hazırda <b>əvvəlki versiyanı</b> oxuyursunuz</span>
        <button class="ed-link-btn" id="btn-ed-top" type="button">Yeni Tam Kitab nəşrinə qayıt</button>
      </div>` : ""}
      <div class="a2-pdf-banner">
        <div class="a2-pdf-info">
          <div class="a2-pdf-badge">YENİ · TAM KİTAB NƏŞRİ</div>
          <div class="a2-pdf-title">75 Sual — PDF &amp; Word Versiyaları Hazırdır</div>
          <div class="a2-pdf-sub">Aydın, axıcı izah · Bütün faktlar tam qorunub · 75/75 keçidli</div>
        </div>
        <div class="a2-pdf-actions">
          <a class="a2-pdf-btn primary" data-dl="tam-kitab-a4" href="./pdf/Edebiyyat75_2026_2027_Tam_Kitab_A4.pdf" download>A4 PDF (110 səh.) ↓</a>
          <a class="a2-pdf-btn" data-dl="tam-kitab-telefon" href="./pdf/Edebiyyat75_2026_2027_Tam_Kitab_Telefon.pdf" download>Telefon PDF ↓</a>
          <a class="a2-pdf-btn" data-dl="tam-kitab-word" href="./pdf/Edebiyyat75_2026_2027_Tam_Kitab.docx" download>Word (.docx) ↓</a>
        </div>
      </div>
      ${resumeHtml}
      <div class="search-bar-wrap">
        <div class="search-box">
          <span class="search-ico">${ICONS.search}</span>
          <input id="search-in" class="search-input" type="search" placeholder="Sual, yazıçı, əsər axtar (məs: coser, hamlet)…" value="${esc(state.search)}" autocomplete="off">
          ${state.search ? '<button id="search-clr" class="search-clear" type="button" aria-label="Təmizlə">✕</button>' : ""}
        </div>
        <div class="filter-row">${filters}</div>
      </div>
      <main class="toc-list">${groupsHtml}</main>
      <footer class="ed-corner-bar">
        <span>Aktiv mətn: <b>${state.edition === "classic" ? "Əvvəlki versiya (Arxiv)" : "Tam Kitab Nəşri (Yeni)"}</b></span>
        <button class="ed-link-btn" id="btn-ed-corner" type="button">${state.edition === "classic" ? "Yeni nəşrə keç" : "Əvvəlki versiyaya keç"}</button>
      </footer>
    `;

    const $edCorner = document.getElementById("btn-ed-corner");
    if ($edCorner) $edCorner.onclick = () => switchEdition(state.edition === "classic" ? "new" : "classic");
    const $edTop = document.getElementById("btn-ed-top");
    if ($edTop) $edTop.onclick = () => switchEdition("new");

    document.getElementById("btn-theme").onclick = () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      applyTheme();
      renderHome();
    };
    const $s = document.getElementById("search-in");
    $s.oninput = (e) => {
      state.search = e.target.value;
      const pos = $s.selectionStart;
      renderHome();
      const $s2 = document.getElementById("search-in");
      if ($s2) { $s2.focus(); $s2.setSelectionRange(pos, pos); }
    };
    const $clr = document.getElementById("search-clr");
    if ($clr) $clr.onclick = () => { state.search = ""; renderHome(); };

    $app.querySelectorAll("[data-filter]").forEach((b) => {
      b.onclick = () => { state.filter = b.dataset.filter; renderHome(); };
    });
    $app.querySelectorAll("[data-toggle-sec]").forEach((b) => {
      b.onclick = () => {
        const sc = b.dataset.toggleSec;
        if (state.collapsed.has(sc)) state.collapsed.delete(sc);
        else state.collapsed.add(sc);
        b.closest(".era-group").classList.toggle("collapsed");
      };
    });
  }

  function renderVisualsAfter(qId, secIdx, totalSecs) {
    const rawItems = state.visuals[String(qId)] || [];
    const lastIdx = typeof totalSecs === "number" && totalSecs > 0 ? totalSecs - 1 : 99;
    const items = rawItems.filter((v) => Math.min(v.afterSection, lastIdx) === secIdx);
    if (!items.length) return "";
    return items.map((v) => {
      if (v.type === "image") {
        return `
          <figure class="vis-card" data-vis>
            <div class="vis-img-wrap" data-lb-src="${esc(v.src)}" data-lb-title="${esc(v.title)}" data-lb-text="${esc(v.caption)}">
              <img src="${esc(v.src)}" alt="${esc(v.title)}" loading="lazy" decoding="async">
              <span class="vis-zoom-pill">Böyüt ⤢</span>
            </div>
            <figcaption class="vis-cap">
              <div class="vis-title">${esc(v.title)}</div>
              <div class="vis-text">${esc(v.caption)}</div>
              ${v.credit ? `<div class="vis-credit">${esc(v.credit)}</div>` : ""}
            </figcaption>
          </figure>`;
      }
      if (v.type === "diagram" && v.kind === "timeline") {
        return `
          <div class="vis-card vis-diagram" data-vis>
            <div class="vis-diag-head">
              <div class="vis-diag-kicker">VİZUAL XƏRİTƏ</div>
              <div class="vis-diag-title">${esc(v.title)}</div>
              ${v.subtitle ? `<div class="vis-diag-sub">${esc(v.subtitle)}</div>` : ""}
            </div>
            <div class="vis-timeline">
              ${v.items.map((it) => `
                <div class="vis-tl-item">
                  <div class="vis-tl-top">
                    <span class="vis-tl-era">${esc(it.era)}</span>
                    <span class="vis-tl-lbl">${esc(it.label)}</span>
                  </div>
                  <div class="vis-tl-note">${esc(it.note)}</div>
                </div>`).join("")}
            </div>
          </div>`;
      }
      if (v.type === "diagram" && v.kind === "comparison") {
        return `
          <div class="vis-card vis-diagram" data-vis>
            <div class="vis-diag-head">
              <div class="vis-diag-kicker">MÜQAYİSƏ KARTI</div>
              <div class="vis-diag-title">${esc(v.title)}</div>
              ${v.subtitle ? `<div class="vis-diag-sub">${esc(v.subtitle)}</div>` : ""}
            </div>
            <div class="vis-comp-grid">
              ${v.columns.map((col) => `
                <div class="vis-comp-col" data-color="${esc(col.color || "accent")}">
                  <div class="vis-comp-badge">${esc(col.badge)}</div>
                  <ul class="vis-comp-list">${col.items.map((li) => `<li>${esc(li)}</li>`).join("")}</ul>
                </div>`).join("")}
            </div>
          </div>`;
      }
      if (v.type === "diagram" && v.kind === "mindmap") {
        return `
          <div class="vis-card vis-diagram" data-vis>
            <div class="vis-diag-head">
              <div class="vis-diag-kicker">BEYİN XƏRİTƏSİ (MIND MAP)</div>
              <div class="vis-diag-title">${esc(v.title)}</div>
              ${v.subtitle ? `<div class="vis-diag-sub">${esc(v.subtitle)}</div>` : ""}
            </div>
            <div class="vis-mm">
              <div class="vis-mm-hub">${esc(v.hub)}</div>
              <div class="vis-mm-stem"></div>
              <div class="vis-mm-grid">
                ${v.branches.map((b) => `
                  <div class="vis-mm-node" data-tone="${esc(b.tone || "accent")}">
                    <div class="vis-mm-node-h">
                      <span>${esc(b.title)}</span>
                      ${b.tag ? `<span class="vis-mm-tag">${esc(b.tag)}</span>` : ""}
                    </div>
                    <div class="vis-mm-node-p">${esc(b.text)}</div>
                  </div>`).join("")}
              </div>
            </div>
          </div>`;
      }
      if (v.type === "diagram" && v.kind === "split") {
        const colsClass = v.parts.length >= 3 ? "cols-3" : "cols-2";
        return `
          <div class="vis-card vis-diagram" data-vis>
            <div class="vis-diag-head">
              <div class="vis-diag-kicker">${esc(v.kicker || "STRUKTUR BÖLGÜSÜ")}</div>
              <div class="vis-diag-title">${esc(v.title)}</div>
              ${v.subtitle ? `<div class="vis-diag-sub">${esc(v.subtitle)}</div>` : ""}
            </div>
            <div class="vis-split-grid ${colsClass}">
              ${v.parts.map((pt) => `
                <div class="vis-split-card" data-tone="${esc(pt.tone || "accent")}">
                  <div class="vis-split-top">
                    <span class="vis-split-num">${esc(pt.badge)}</span>
                    <div>
                      <div class="vis-split-title">${esc(pt.title)}</div>
                      ${pt.sub ? `<div class="vis-split-sub">${esc(pt.sub)}</div>` : ""}
                    </div>
                  </div>
                  <ul class="vis-split-list">${pt.items.map((li) => `<li>${esc(li)}</li>`).join("")}</ul>
                </div>`).join("")}
            </div>
          </div>`;
      }
      if (v.type === "diagram" && v.kind === "rooms") {
        return `
          <div class="vis-card vis-diagram" data-vis>
            <div class="vis-diag-head">
              <div class="vis-diag-kicker">RƏNGLİ SİMVOL XƏRİTƏSİ</div>
              <div class="vis-diag-title">${esc(v.title)}</div>
              ${v.subtitle ? `<div class="vis-diag-sub">${esc(v.subtitle)}</div>` : ""}
            </div>
            <div class="vis-rooms-grid">
              ${v.rooms.map((rm) => `
                <div class="vis-room-tile" style="background:${esc(rm.bg)};color:${esc(rm.fg)};">
                  <span class="vis-room-num">OTAQ ${esc(rm.num)}</span>
                  <span class="vis-room-name">${esc(rm.name)}</span>
                  <span class="vis-room-az">${esc(rm.az)}</span>
                </div>`).join("")}
            </div>
          </div>`;
      }
      if (v.type === "diagram" && v.kind === "takeaway") {
        return `
          <div class="vis-card vis-diagram vis-takeaway" data-vis>
            <div class="vis-diag-head">
              <div class="vis-diag-kicker">İMTAHAN XÜLASƏSİ</div>
              <div class="vis-diag-title">${esc(v.title)}</div>
            </div>
            ${v.quote ? `<blockquote class="vis-tk-quote">“${esc(v.quote)}”</blockquote>` : ""}
            <ul class="vis-tk-list">${v.points.map((pt) => `<li>${esc(pt)}</li>`).join("")}</ul>
          </div>`;
      }
      return "";
    }).join("");
  }

  function wireVisuals() {
    const cards = $app.querySelectorAll(".vis-card[data-vis]");
    if (!cards.length) return;
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("is-visible");
            io.unobserve(en.target);
          }
        });
      }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });
      cards.forEach((c) => io.observe(c));
    } else {
      cards.forEach((c) => c.classList.add("is-visible"));
    }

    // Wire Prezi Sticky Stage (sync active paragraph <-> right stage zoom)
    const $steps = [...$app.querySelectorAll(".prezi-step[data-step]")];
    const $slides = [...$app.querySelectorAll(".prezi-slide[data-slide]")];
    const $dots = [...$app.querySelectorAll(".prezi-dot[data-dot]")];
    const $lbl = document.getElementById("prezi-stage-label");
    if ($steps.length && $slides.length) {
      let activeIdx = 0;
      let manualLockUntil = 0;
      const setStep = (idx) => {
        if (idx < 0 || idx >= $steps.length) return;
        activeIdx = idx;
        $steps.forEach((el, i) => el.classList.toggle("is-active", i === idx));
        $slides.forEach((el, i) => el.classList.toggle("is-active", i === idx));
        $dots.forEach((el, i) => el.classList.toggle("is-active", i === idx));
        if ($lbl) $lbl.textContent = `Səhnə ${idx + 1} / ${$steps.length}`;
      };
      setStep(0);

      $steps.forEach((el, i) => {
        el.addEventListener("click", () => {
          manualLockUntil = Date.now() + 700;
          setStep(i);
        });
      });
      $dots.forEach((el, i) => {
        el.addEventListener("click", () => {
          manualLockUntil = Date.now() + 800;
          setStep(i);
          $steps[i].scrollIntoView({ behavior: "smooth", block: "center" });
        });
      });

      const $pPrev = document.getElementById("prezi-prev");
      const $pNext = document.getElementById("prezi-next");
      const jumpStep = (nextIdx) => {
        if (nextIdx < 0 || nextIdx >= $steps.length) return;
        manualLockUntil = Date.now() + 800;
        setStep(nextIdx);
        $steps[nextIdx].scrollIntoView({ behavior: "smooth", block: "center" });
      };
      if ($pPrev) $pPrev.onclick = () => jumpStep(activeIdx - 1);
      if ($pNext) $pNext.onclick = () => jumpStep(activeIdx + 1);

      if ("IntersectionObserver" in window) {
        const stepIO = new IntersectionObserver((entries) => {
          if (Date.now() < manualLockUntil) return;
          let best = null;
          entries.forEach((en) => {
            if (en.isIntersecting && (!best || en.intersectionRatio > best.intersectionRatio)) {
              best = en;
            }
          });
          if (best) {
            const idx = Number(best.target.dataset.step);
            if (!Number.isNaN(idx) && idx !== activeIdx) setStep(idx);
          }
        }, { threshold: [0.3, 0.6], rootMargin: "-22% 0px -38% 0px" });
        $steps.forEach((el) => stepIO.observe(el));
      }
    }

    const $lb = document.getElementById("img-lightbox");
    const $lbImg = document.getElementById("lb-img");
    const $lbTitle = document.getElementById("lb-title");
    const $lbText = document.getElementById("lb-text");
    const $lbClose = document.getElementById("lb-close");
    if (!$lb) return;

    const closeLb = () => { $lb.hidden = true; };
    $app.querySelectorAll(".vis-img-wrap[data-lb-src]").forEach((el) => {
      el.onclick = () => {
        $lbImg.src = el.dataset.lbSrc;
        $lbImg.alt = el.dataset.lbTitle || "";
        $lbTitle.textContent = el.dataset.lbTitle || "";
        $lbText.textContent = el.dataset.lbText || "";
        $lb.hidden = false;
      };
    });
    $lbClose.onclick = closeLb;
    $lb.onclick = (e) => { if (e.target === $lb) closeLb(); };
    document.onkeydown = (e) => { if (e.key === "Escape" && !$lb.hidden) closeLb(); };
  }

  function renderQuestion(id) {
    hidePopover();
    const q = getQuestion(id);
    if (!q) {
      state.pendingUnlockId = id;
      location.hash = "#/unlock?next=" + id;
      return;
    }

    state.last = id;
    localStorage.setItem(PREFIX + "last", String(id));
    const isDone = state.read.has(id);

    // Build body based on styleMode (ac | ez | facts) & sizeMode (norm | ext)
    const qVisuals = state.visuals[String(id)] || [];
    const usePrezi = qVisuals.length > 0 && state.styleMode !== "facts";
    let bodyHtml = "";
    if (state.styleMode === "facts") {
      bodyHtml = q.facts.map((f) => `
        <section class="sec-block">
          <h2 class="sec-heading">${esc(f.h)}</h2>
          <div class="facts-grid">${f.items.map((it) => `<span class="fact-pill">${it}</span>`).join("")}</div>
        </section>`).join("");
    } else {
      const list = state.styleMode === "ez"
        ? (state.sizeMode === "norm" ? q.views.ez_norm : q.views.ez_ext)
        : (state.sizeMode === "norm" ? q.views.ac_norm : q.views.ac_ext);

      const renderSecInner = (sec) => {
        if (state.styleMode === "ez") {
          return `<h2 class="sec-heading">${esc(sec.h)}</h2><ul class="sec-bullets">${sec.b.map((li) => `<li>${li}</li>`).join("")}</ul>`;
        }
        const parasHtml = (sec.ps && sec.ps.length)
          ? sec.ps.map((p) => `<p class="sec-para">${p}</p>`).join("")
          : `<p class="sec-para">${sec.p}</p>`;
        const ulHtml = sec.ul && sec.ul.length ? `<ul class="sec-bullets">${sec.ul.map((li) => `<li>${li}</li>`).join("")}</ul>` : "";
        return `<h2 class="sec-heading">${esc(sec.h)}</h2>${parasHtml}${ulHtml}`;
      };

      if (usePrezi) {
        const stepsHtml = list.map((sec, idx) => `
          <section class="sec-block prezi-step" data-step="${idx}">
            ${renderSecInner(sec)}
            <div class="prezi-inline-vis">${renderVisualsAfter(id, idx, list.length)}</div>
          </section>`).join("");

        const slidesHtml = list.map((sec, idx) => {
          const visHtml = renderVisualsAfter(id, idx, list.length) || renderVisualsAfter(id, 0, list.length);
          return `<div class="prezi-slide" data-slide="${idx}">${visHtml}</div>`;
        }).join("");

        const dotsHtml = list.map((_, idx) =>
          `<button class="prezi-dot" type="button" data-dot="${idx}" aria-label="Səhnə ${idx + 1}">${idx + 1}</button>`
        ).join("");

        bodyHtml = `
          <div class="prezi-steps">${stepsHtml}</div>
          <aside class="prezi-stage-col" aria-label="Vizual Səhnə">
            <div class="prezi-stage-bar">
              <span class="prezi-stage-label" id="prezi-stage-label">Səhnə 1 / ${list.length}</span>
              <div class="prezi-dots">
                <button class="prezi-dot" id="prezi-prev" type="button" aria-label="Əvvəlki səhnə">‹</button>
                ${dotsHtml}
                <button class="prezi-dot" id="prezi-next" type="button" aria-label="Sonrakı səhnə">›</button>
              </div>
            </div>
            <div class="prezi-viewport">${slidesHtml}</div>
          </aside>`;
      } else {
        bodyHtml = list.map((sec) => `<section class="sec-block">${renderSecInner(sec)}</section>`).join("");
      }
    }

    const vocabHtml = q.vocab.map(([enW, azW]) =>
      `<div class="vocab-item"><b>${esc(enW)}</b> — ${esc(azW)}</div>`
    ).join("");

    const relIds = state.related[String(id)] || [];
    const relHtml = relIds.length ? `
      <div class="related-box">
        <div class="related-h">Əlaqəli suallar</div>
        <div class="related-chips">
          ${relIds.map((rid) => {
            const item = state.index.questions.find((x) => x.id === rid);
            if (!item) return "";
            const canOpen = item.free || isUnlocked();
            const shortTitle = item.en.length > 34 ? item.en.slice(0, 34) + "…" : item.en;
            return `<a class="rel-chip" href="${canOpen ? "#/q/" + rid : "#/unlock?next=" + rid}"><b>#${String(rid).padStart(2, "0")}</b> ${esc(shortTitle)}</a>`;
          }).join("")}
        </div>
      </div>` : "";

    const prevId = id > 1 ? id - 1 : null;
    const nextId = id < 75 ? id + 1 : null;
    const goHref = (targetId) => {
      if (!targetId) return "#/";
      const t = state.index.questions.find((x) => x.id === targetId);
      return (t && (t.free || isUnlocked())) ? "#/q/" + targetId : "#/unlock?next=" + targetId;
    };

    $app.classList.add("has-desk");
    $app.classList.toggle("side-hidden", state.sideHidden);
    $app.innerHTML = `
      ${buildDesktopSidebar(id)}
      <div class="desk-main">
      <nav class="read-bar">
        <div class="read-left">
          <button class="icon-btn desk-toggle-btn" id="btn-side" type="button" style="display:none;" title="Yan paneli aç/bağla" aria-label="Yan paneli aç/bağla">${ICONS.sidebar}</button>
          <a class="icon-btn" href="#/" aria-label="Mündəricat">${ICONS.back}</a>
          <span class="read-pos">${String(id).padStart(2, "0")} / 75</span>
        </div>
        <div class="read-tools">
          <button class="icon-btn" id="btn-fminus" type="button" aria-label="Şrifti kiçilt">A−</button>
          <button class="icon-btn" id="btn-fplus" type="button" aria-label="Şrifti böyüt">A+</button>
          ${(state.visuals[String(id)] && state.visuals[String(id)].length) ? `<button class="icon-btn ${state.visualsOn ? "active" : ""}" id="btn-vis" type="button" title="Vizualları göstər/gizlət" aria-label="Vizualları göstər/gizlət">${ICONS.image}</button>` : ""}
          <button class="icon-btn ${state.examNight ? "active" : ""}" id="btn-night" type="button" title="İmtahan Gecəsi Rejimi" aria-label="İmtahan Gecəsi Rejimi">${ICONS.spark}</button>
          <button class="icon-btn" id="btn-theme" type="button" aria-label="Mövzu">${state.theme === "dark" ? ICONS.sun : ICONS.moon}</button>
        </div>
      </nav>

      <article class="read-wrap ${usePrezi && state.visualsOn && !state.examNight ? "has-prezi" : ""}" id="swipe-area">
        <header class="q-header">
          <div class="q-kicker">
            <span class="rule-tag">${RULE_AZ[q.rule]}</span>
            <span>${esc(q.sec_az)}</span>
          </div>
          <h1 class="q-title-en"><span class="q-title-num">${String(q.id).padStart(2, "0")}.</span>${esc(q.en)}</h1>
          <div class="q-title-az">${esc(q.az)}</div>
        </header>

        <div class="mode-panel">
          <div class="mode-row">
            <span class="mode-lbl">Üslub</span>
            <div class="seg-group">
              <button class="seg-btn ${state.styleMode === "ac" ? "active" : ""}" type="button" data-style="ac">Akademik</button>
              <button class="seg-btn ${state.styleMode === "ez" ? "active" : ""}" type="button" data-style="ez">Asan (Bəndli)</button>
              <button class="seg-btn ${state.styleMode === "facts" ? "active" : ""}" type="button" data-style="facts">Faktlar</button>
            </div>
          </div>
          ${state.styleMode !== "facts" ? `
          <div class="mode-row">
            <span class="mode-lbl">Həcm</span>
            <div class="seg-group">
              <button class="seg-btn ${state.sizeMode === "norm" ? "active" : ""}" type="button" data-size="norm">Normal (Qısa)</button>
              <button class="seg-btn ${state.sizeMode === "ext" ? "active" : ""}" type="button" data-size="ext">Geniş (Tam)</button>
            </div>
          </div>` : ""}
        </div>

        ${!state.hintClosed ? `
        <div class="tap-hint" id="tap-hint">
          <span>İpucu: İstənilən ingilis sözünün üstünə <b>2 dəfə toxunun</b> — AZ mənası və tələffüzü çıxacaq.</span>
          <button type="button" id="close-hint">Başa düşdüm</button>
        </div>` : ""}

        ${q.intro_ref ? `<div class="q-intro-tip">Giriş üçün əvvəlki sualdan (<a href="${goHref(q.intro_ref)}">#${String(q.intro_ref).padStart(2, "0")}</a>) müəllif haqqında 1–2 cümlə götürə bilərsən.</div>` : ""}

        <div class="article-body ${usePrezi ? "is-prezi" : ""} ${state.examNight ? "exam-night" : ""} ${state.visualsOn ? "" : "visuals-off"}" id="article-body">
          ${bodyHtml}
        </div>

        <button class="done-btn ${isDone ? "is-done" : ""}" id="btn-done" type="button">
          ${isDone ? ICONS.check + " Oxunub (geri al)" : "Oxudum ✓"}
        </button>

        ${relHtml}

        <div class="pager">
          <button class="pager-btn" id="btn-prev" type="button" ${prevId ? "" : "disabled"}>‹ Əvvəlki</button>
          <button class="pager-btn" id="btn-next" type="button" ${nextId ? "" : "disabled"}>Sonrakı ›</button>
        </div>

        <div class="lic-foot">
          <span>Mənbə: ${esc(q.source)}</span>
          <button class="ed-inline-btn" id="btn-ed-foot" type="button">${state.edition === "classic" ? "Əvvəlki versiya · Yeni nəşrə keç" : "Əvvəlki versiya"}</button>
        </div>
      </article>
      </div>
    `;
    wireDesktopSidebar(id, () => renderQuestion(id));
    wireVisuals();

    window.scrollTo(0, 0);

    // Controls
    const $bv = document.getElementById("btn-vis");
    if ($bv) $bv.onclick = () => {
      state.visualsOn = !state.visualsOn;
      localStorage.setItem(PREFIX + "visuals", state.visualsOn ? "1" : "0");
      $bv.classList.toggle("active", state.visualsOn);
      document.getElementById("article-body").classList.toggle("visuals-off", !state.visualsOn);
      document.getElementById("swipe-area").classList.toggle("has-prezi", usePrezi && state.visualsOn && !state.examNight);
      if (state.visualsOn) wireVisuals();
    };
    const $bs = document.getElementById("btn-side");
    if ($bs) $bs.onclick = () => {
      state.sideHidden = !state.sideHidden;
      localStorage.setItem(PREFIX + "sideHidden", state.sideHidden ? "1" : "0");
      $app.classList.toggle("side-hidden", state.sideHidden);
    };
    document.getElementById("btn-fminus").onclick = () => { if (state.fontIdx > 0) { state.fontIdx--; applyFont(); } };
    document.getElementById("btn-fplus").onclick = () => { if (state.fontIdx < FONT_SIZES.length - 1) { state.fontIdx++; applyFont(); } };
    document.getElementById("btn-theme").onclick = () => { state.theme = state.theme === "dark" ? "light" : "dark"; applyTheme(); renderQuestion(id); };
    document.getElementById("btn-night").onclick = () => {
      state.examNight = !state.examNight;
      localStorage.setItem(PREFIX + "examNight", state.examNight ? "1" : "0");
      document.getElementById("btn-night").classList.toggle("active", state.examNight);
      document.getElementById("article-body").classList.toggle("exam-night", state.examNight);
      document.getElementById("swipe-area").classList.toggle("has-prezi", usePrezi && state.visualsOn && !state.examNight);
    };
    const $ch = document.getElementById("close-hint");
    if ($ch) $ch.onclick = () => { state.hintClosed = true; localStorage.setItem(PREFIX + "hintClosed", "1"); document.getElementById("tap-hint").remove(); };

    $app.querySelectorAll("[data-style]").forEach((b) => {
      b.onclick = () => {
        state.styleMode = b.dataset.style;
        localStorage.setItem(PREFIX + "style", state.styleMode);
        renderQuestion(id);
      };
    });
    $app.querySelectorAll("[data-size]").forEach((b) => {
      b.onclick = () => {
        state.sizeMode = b.dataset.size;
        localStorage.setItem(PREFIX + "size", state.sizeMode);
        renderQuestion(id);
      };
    });

    document.getElementById("btn-done").onclick = () => {
      if (state.read.has(id)) {
        state.read.delete(id);
      } else {
        state.read.add(id);
        const who = state.nick ? ` (${state.nick})` : "";
        trackEvent("/edebiyyat-75/event/mark-read", `Oxudum ✓${who} #${String(id).padStart(2, "0")}`);
      }
      saveJSON("read", Array.from(state.read));
      renderQuestion(id);
    };

    const $edFoot = document.getElementById("btn-ed-foot");
    if ($edFoot) $edFoot.onclick = () => switchEdition(state.edition === "classic" ? "new" : "classic");

    if (prevId) document.getElementById("btn-prev").onclick = () => { location.hash = goHref(prevId); };
    if (nextId) document.getElementById("btn-next").onclick = () => { location.hash = goHref(nextId); };

    // Double-click (desktop) & double-tap (mobile) word popover
    const $body = document.getElementById("article-body");
    $body.addEventListener("dblclick", (e) => {
      const sel = (window.getSelection() || "").toString().trim();
      const word = sel || extractWordAtPoint(e.clientX, e.clientY);
      const hit = lookupWord(word, q);
      if (hit) {
        showPopover(hit);
        if (!state.glossTracked) {
          state.glossTracked = true;
          trackEvent("/edebiyyat-75/event/glossary-used", "Söz lüğəti istifadə olundu");
        }
      }
    });

    let lastTapTime = 0, lastTapX = 0, lastTapY = 0;
    $body.addEventListener("touchend", (e) => {
      if (e.changedTouches.length !== 1) return;
      const t = e.changedTouches[0];
      const now = Date.now();
      if (now - lastTapTime < 340 && Math.abs(t.clientX - lastTapX) < 35 && Math.abs(t.clientY - lastTapY) < 35) {
        const word = extractWordAtPoint(t.clientX, t.clientY);
        const hit = lookupWord(word, q);
        if (hit) {
          showPopover(hit);
          if (!state.glossTracked) {
            state.glossTracked = true;
            trackEvent("/edebiyyat-75/event/glossary-used", "Söz lüğəti istifadə olundu");
          }
        }
        lastTapTime = 0;
      } else {
        lastTapTime = now; lastTapX = t.clientX; lastTapY = t.clientY;
      }
    }, { passive: true });

    // Horizontal swipe navigation
    let sx = 0, sy = 0;
    const $sw = document.getElementById("swipe-area");
    $sw.addEventListener("touchstart", (e) => { if (e.touches.length === 1) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; } }, { passive: true });
    $sw.addEventListener("touchend", (e) => {
      if (e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 78 && Math.abs(dy) < 48) {
        if (dx < 0 && nextId) location.hash = goHref(nextId);
        else if (dx > 0 && prevId) location.hash = goHref(prevId);
      }
    }, { passive: true });
  }

  function renderUnlock(nextId) {
    document.body.classList.remove("is-reading");
    $app.classList.remove("has-desk");
    hidePopover();
    const waText = encodeURIComponent("Salam! ADU English & American Literature 2026/2027 (75 Sual) tam elektron versiya üçün giriş kodu əldə etmək istəyirəm.");
    const waHref = WA_NUMBER ? `https://wa.me/${WA_NUMBER}?text=${waText}` : `https://wa.me/?text=${waText}`;

    $app.innerHTML = `
      <nav class="read-bar">
        <div class="read-left">
          <a class="icon-btn" href="#/" aria-label="Geri">${ICONS.back}</a>
          <span class="read-pos">Tam Versiya</span>
        </div>
        <button class="icon-btn" id="btn-theme" type="button">${state.theme === "dark" ? ICONS.sun : ICONS.moon}</button>
      </nav>
      <main class="card-screen">
        <div class="panel-card">
          <h1>Giriş kodunu daxil edin</h1>
          <p>İlk 5 sual pulsuzdur. Qalan 70 sualı (Akademik + Asan bəndli + Normal/Geniş + Oflayn rejim) açmaq üçün giriş kodunu yazın.</p>
          <form id="unlock-form">
            <input id="code-in" class="code-input" type="text" maxlength="20" placeholder="Giriş kodu" autocomplete="off" spellcheck="false" required>
            <div id="code-err" class="err-msg" hidden></div>
            <button id="code-btn" class="primary-btn" type="submit">75 Sualı Aç</button>
          </form>
          <a class="secondary-btn" href="${waHref}" target="_blank" rel="noopener">Tam versiyanı əldə etmək üçün yazın (WhatsApp)</a>
          <a class="secondary-btn" href="#/q/1">Pulsuz ilk 5 suala bax (#01–#05)</a>
        </div>
      </main>
    `;

    document.getElementById("btn-theme").onclick = () => { state.theme = state.theme === "dark" ? "light" : "dark"; applyTheme(); renderUnlock(nextId); };
    const $in = document.getElementById("code-in");

    document.getElementById("unlock-form").onsubmit = async (e) => {
      e.preventDefault();
      const $err = document.getElementById("code-err");
      const $btn = document.getElementById("code-btn");
      $err.hidden = true;
      $btn.disabled = true;
      $btn.textContent = "Yoxlanılır…";
      try {
        await unlockWithCode($in.value);
        location.hash = nextId ? "#/q/" + nextId : "#/";
      } catch (err) {
        $err.textContent = err.message || "Xəta baş verdi.";
        $err.hidden = false;
        $btn.disabled = false;
        $btn.textContent = "75 Sualı Aç";
      }
    };
  }

  function renderAbout() {
    $app.classList.remove("has-desk");
    hidePopover();
    $app.innerHTML = `
      <nav class="read-bar">
        <div class="read-left">
          <a class="icon-btn" href="#/" aria-label="Geri">${ICONS.back}</a>
          <span class="read-pos">Haqqında &amp; Quraşdırma</span>
        </div>
        <button class="icon-btn" id="btn-theme" type="button">${state.theme === "dark" ? ICONS.sun : ICONS.moon}</button>
      </nav>
      <main class="card-screen">
        <div class="panel-card">
          <h1>Ana Ekrana Əlavə Et (Tətbiq kimi)</h1>
          <p>Bu vəsaiti telefonun ana ekranına əlavə etdikdən sonra internet olmadan da (metroda, universitetdə) tam sürətlə işləyir.</p>
          ${state.deferredPrompt ? '<button id="btn-install" class="primary-btn" style="margin-bottom:12px;">Ana ekrana əlavə et</button>' : ""}
          <div class="step-box"><b>Android (Chrome):</b> Sağ üst menyu (⋮) → <b>"Ana ekrana əlavə et"</b> / <b>"Tətbiqi quraşdır"</b>.</div>
          <div class="step-box"><b>iPhone (Safari):</b> Aşağıdakı <b>Paylaş (↑)</b> düyməsi → <b>"Ana Ekrana Əlavə Et"</b> → <b>"Əlavə et"</b>.</div>
          <div class="step-box"><b>Tam Kitab Nəşri (PDF &amp; Word):</b> Bütün 75 sual aydın, axıcı izah və tam faktlarla:
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
              <a class="a2-pdf-btn primary" data-dl="tam-kitab-a4" href="./pdf/Edebiyyat75_2026_2027_Tam_Kitab_A4.pdf" download>A4 PDF (110 səh.) ↓</a>
              <a class="a2-pdf-btn" data-dl="tam-kitab-telefon" href="./pdf/Edebiyyat75_2026_2027_Tam_Kitab_Telefon.pdf" download>Telefon PDF ↓</a>
              <a class="a2-pdf-btn" data-dl="tam-kitab-word" href="./pdf/Edebiyyat75_2026_2027_Tam_Kitab.docx" download>Word (.docx) ↓</a>
            </div>
          </div>
          <div class="step-box"><b>Əvvəlki Nəşr (Arxiv):</b> Saytda oxunan əvvəlki qısa konspekt versiyasını buradan dəyişə və ya köhnə PDF-ləri yükləyə bilərsiniz:
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
              <button id="btn-ed-about" class="a2-pdf-btn" type="button">${state.edition === "classic" ? "Yeni Tam Kitab nəşrinə qayıt" : "Saytda əvvəlki versiyaya keç"}</button>
              <a class="a2-pdf-btn" data-dl="kohne-a4" href="./pdf/Edebiyyat75_A2_SuperAsan_A4.pdf" download>Köhnə Qısa PDF (A4) ↓</a>
              <a class="a2-pdf-btn" data-dl="kohne-telefon" href="./pdf/Edebiyyat75_A2_SuperAsan_Telefon.pdf" download>Köhnə Qısa PDF (Tel) ↓</a>
            </div>
          </div>
          ${state.notrack ? '<div class="notrack-pill">Admin rejimi: Bu cihaz statistikada sayılmır (?notrack=0 ilə aç)</div>' : ""}
          <p style="font-size:12.5px;color:var(--muted);margin-top:10px;">Versiya ${APP_VERSION} · Bütün 75/75 sual açıqdır${state.nick ? ` · Nickname: <b>${esc(state.nick)}</b>` : ""}</p>
          <button id="btn-reset" class="secondary-btn" type="button">Oxunma irəliləyişini sıfırla</button>
        </div>
      </main>
    `;
    const $edAbout = document.getElementById("btn-ed-about");
    if ($edAbout) $edAbout.onclick = () => switchEdition(state.edition === "classic" ? "new" : "classic");
    document.getElementById("btn-theme").onclick = () => { state.theme = state.theme === "dark" ? "light" : "dark"; applyTheme(); renderAbout(); };
    const $inst = document.getElementById("btn-install");
    if ($inst) $inst.onclick = async () => {
      state.deferredPrompt.prompt();
      await state.deferredPrompt.userChoice;
      state.deferredPrompt = null;
      renderAbout();
    };
    document.getElementById("btn-reset").onclick = () => {
      state.read.clear();
      saveJSON("read", []);
      location.hash = "#/";
    };
  }

  function checkNoTrackParam() {
    try {
      const sp = new URLSearchParams(location.search);
      if (sp.has("notrack")) {
        const val = sp.get("notrack") !== "0";
        state.notrack = val;
        if (val) localStorage.setItem(PREFIX + "notrack", "1");
        else localStorage.removeItem(PREFIX + "notrack");
        sp.delete("notrack");
        const cleanUrl = location.pathname + (sp.toString() ? "?" + sp.toString() : "") + location.hash;
        history.replaceState(null, "", cleanUrl);
      }
    } catch {}
  }

  function trackPage(path, title) {
    if (state.notrack) return;
    let tries = 0;
    const send = () => {
      if (window.goatcounter && typeof window.goatcounter.count === "function") {
        try { window.goatcounter.count({ path, title: title || document.title }); } catch {}
      } else if (tries < 20) {
        tries++;
        setTimeout(send, 200);
      }
    };
    send();
  }

  function trackEvent(path, title) {
    if (state.notrack) return;
    let tries = 0;
    const send = () => {
      if (window.goatcounter && typeof window.goatcounter.count === "function") {
        try { window.goatcounter.count({ path, title: title || path, event: true }); } catch {}
      } else if (tries < 20) {
        tries++;
        setTimeout(send, 200);
      }
    };
    send();
  }

  function slugifyNick(raw) {
    return normAZ(raw || "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 24) || "anon";
  }

  function maybeShowNicknameModal() {
    // Track 1-time unique device ping even if user skips nickname
    if (!state.notrack && !localStorage.getItem(PREFIX + "uPing")) {
      localStorage.setItem(PREFIX + "uPing", "1");
      trackEvent("/edebiyyat-75/event/unique-visitor", "Yeni unikal istifadəçi");
    }
    if (state.nickDone || state.notrack) return;
    const $modal = document.getElementById("nick-modal");
    const $form = document.getElementById("nick-form");
    const $input = document.getElementById("nick-input");
    const $skip = document.getElementById("nick-skip");
    if (!$modal || !$form) return;

    $modal.hidden = false;
    setTimeout(() => { try { $input.focus(); } catch {} }, 120);

    const finish = (rawNick) => {
      const clean = (rawNick || "").trim().slice(0, 24);
      state.nickDone = true;
      localStorage.setItem(PREFIX + "nickDone", "1");
      if (clean) {
        state.nick = clean;
        localStorage.setItem(PREFIX + "nick", clean);
        const slug = slugifyNick(clean);
        trackEvent(`/edebiyyat-75/nick/${slug}`, `Nickname: ${clean}`);
      } else {
        trackEvent("/edebiyyat-75/event/nick-skipped", "Nickname keçildi");
      }
      $modal.hidden = true;
      route();
    };

    $form.onsubmit = (e) => {
      e.preventDefault();
      finish($input.value);
    };
    $skip.onclick = () => finish("");
  }

  // Global download click tracking (PDF / Word)
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-dl]");
    if (!a) return;
    const key = a.dataset.dl;
    const who = state.nick ? ` (${state.nick})` : "";
    trackEvent(`/edebiyyat-75/dl/${key}`, `Yükləmə: ${key}${who}`);
  });

  function route() {
    const h = location.hash || "#/";
    if (h.startsWith("#/q/")) {
      const id = parseInt(h.slice(4), 10);
      if (id >= 1 && id <= 75) {
        document.body.classList.add("is-reading");
        const q = getQuestion(id);
        trackPage(`/edebiyyat-75/q/${String(id).padStart(2, "0")}`, q ? `Q${String(id).padStart(2, "0")}: ${q.en}` : `Q${id}`);
        return renderQuestion(id);
      }
    }
    document.body.classList.remove("is-reading");
    if (h.startsWith("#/unlock")) {
      trackPage("/edebiyyat-75/", "Ədəbiyyat 75 — Mündəricat");
      return renderHome();
    }
    if (h.startsWith("#/about")) {
      trackPage("/edebiyyat-75/about", "Ədəbiyyat 75 — Haqqında");
      return renderAbout();
    }
    trackPage("/edebiyyat-75/", "Ədəbiyyat 75 — Mündəricat");
    return renderHome();
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    state.deferredPrompt = e;
  });

  function startSnow() {
    const $snow = document.getElementById("snow-layer");
    if (!$snow || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 20; i++) {
      const f = document.createElement("span");
      f.className = "snowflake";
      const size = (3.2 + (i % 4) * 1.4).toFixed(1);
      const left = ((i * 5.1 + (i % 3) * 2.3) % 98).toFixed(1);
      const dur = (9 + (i % 6) * 2.2).toFixed(1);
      const delay = (-(i * 1.37) % 12).toFixed(2);
      const drift = (i % 2 === 0 ? 1 : -1) * (10 + (i % 4) * 6);
      f.style.cssText = `width:${size}px;height:${size}px;left:${left}%;animation-duration:${dur}s;animation-delay:${delay}s;--drift:${drift}px;opacity:${(0.16 + (i % 4) * 0.06).toFixed(2)};`;
      frag.appendChild(f);
    }
    $snow.appendChild(frag);
  }

  function hideSplash(startTime) {
    const $sp = document.getElementById("winter-splash");
    if (!$sp) return;
    const wait = Math.max(0, 750 - (Date.now() - startTime));
    setTimeout(() => $sp.classList.add("is-gone"), wait);
  }

  async function init() {
    const t0 = Date.now();
    checkNoTrackParam();
    applyTheme();
    applyFont();
    startSnow();
    try {
      const [idxR, freeR, relR, glossR, visR] = await Promise.all([
        fetch("./data/index.json"),
        fetch("./data/free.json"),
        fetch("./data/related.json"),
        fetch("./data/glossary.json"),
        fetch("./data/visuals.json").catch(() => null),
      ]);
      state.index = await idxR.json();
      state.free = await freeR.json();
      state.related = await relR.json();
      state.glossary = await glossR.json();
      if (visR && visR.ok) {
        try { state.visuals = await visR.json(); } catch {}
      }
      if (state.edition === "classic") {
        try {
          const clR = await fetch("./data/classic.json");
          if (clR.ok) state.classic = await clR.json();
          else state.edition = "new";
        } catch { state.edition = "new"; }
      }
      await restoreUnlockIfSaved();
      window.addEventListener("hashchange", route);
      route();
      setTimeout(maybeShowNicknameModal, 850);
    } catch (err) {
      $app.innerHTML = `<div class="empty-state">Məlumat yüklənərkən xəta baş verdi. Zəhmət olmasa səhifəni yeniləyin.</div>`;
    } finally {
      hideSplash(t0);
    }

    if ("serviceWorker" in navigator) {
      try {
        const reg = await navigator.serviceWorker.register("./sw.js");
        reg.addEventListener("updatefound", () => {
          const nw = reg.installing;
          if (!nw) return;
          nw.addEventListener("statechange", () => {
            if (nw.state === "installed" && navigator.serviceWorker.controller) {
              const $t = document.getElementById("update-toast");
              $t.hidden = false;
              document.getElementById("update-btn").onclick = () => {
                nw.postMessage({ type: "SKIP_WAITING" });
                location.reload();
              };
            }
          });
        });
      } catch {}
    }
  }

  init();
})();
