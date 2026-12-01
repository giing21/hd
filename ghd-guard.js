(function () {
  "use strict";
  var G = window.GiingHD;
  if (!G || !G.dom) return;

  var CFG = { maxDay: 8, baseCd: 15, maxMB: 150, maxSec: 180, turnstileSiteKey: "" };
  var K_Q = "ghd_q14", K_LK = "ghd_lk14", DB = "ghd_guard_db";
  var tabId = "t" + Math.random().toString(36).slice(2, 9);
  var coolTimer = null, memQ = null, tsToken = "", startAt = 0;

  function today() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function getCk() {
    var m = document.cookie.match(/(?:^|;\s*)ghd_q14=([^;]+)/);
    if (!m) return null;
    try { return JSON.parse(decodeURIComponent(m[1])); } catch (e) { return null; }
  }
  function setCk(o) { try { document.cookie = "ghd_q14=" + encodeURIComponent(JSON.stringify(o)) + "; max-age=86400; path=/; SameSite=Lax"; } catch (e) { } }
  function idbSync(wObj, cb) {
    if (!window.indexedDB) { if (cb) cb(null); return; }
    try {
      var req = indexedDB.open(DB, 1);
      req.onupgradeneeded = function () { if (!req.result.objectStoreNames.contains("kv")) req.result.createObjectStore("kv"); };
      req.onsuccess = function () {
        var db = req.result, tx = db.transaction("kv", wObj ? "readwrite" : "readonly"), st = tx.objectStore("kv");
        if (wObj) { st.put(wObj, K_Q); tx.oncomplete = function () { db.close(); }; }
        else { var g = st.get(K_Q); g.onsuccess = function () { db.close(); if (cb) cb(g.result || null); }; g.onerror = function () { db.close(); if (cb) cb(null); }; }
      };
      req.onerror = function () { if (cb) cb(null); };
    } catch (e) { if (cb) cb(null); }
  }
  function mergeQ(a, b) {
    var td = today(), base = { day: td, count: 0, last: 0, ab: 0, maxTs: 0 };
    [a, b].forEach(function (x) {
      if (!x) return;
      base.maxTs = Math.max(base.maxTs, x.maxTs || 0);
      if (x.day === td) {
        base.count = Math.max(base.count, x.count || 0);
        base.last = Math.max(base.last, x.last || 0);
        base.ab = Math.max(base.ab, x.ab || 0);
      }
    });
    return base;
  }
  function loadQ() {
    var ls = null;
    try { ls = JSON.parse(localStorage.getItem(K_Q) || "null"); } catch (e) { }
    memQ = mergeQ(mergeQ(ls, getCk()), memQ);
    return memQ;
  }
  function saveQ(o) {
    o.maxTs = Math.max(o.maxTs || 0, Date.now());
    memQ = o;
    try { localStorage.setItem(K_Q, JSON.stringify(o)); } catch (e) { }
    setCk(o); idbSync(o);
  }
  function cdSec(q) { return Math.min(180, CFG.baseCd * Math.pow(2, Math.min(3, q.ab || 0))); }
  function isLockedOther() {
    try { var l = JSON.parse(localStorage.getItem(K_LK) || "null"); return !!(l && l.id !== tabId && (Date.now() - l.ts) < 15000); } catch (e) { return false; }
  }
  function setLock(on) {
    try {
      if (on) localStorage.setItem(K_LK, JSON.stringify({ id: tabId, ts: Date.now() }));
      else { var l = JSON.parse(localStorage.getItem(K_LK) || "null"); if (l && l.id === tabId) localStorage.removeItem(K_LK); }
    } catch (e) { }
  }

  // Hanya pasang beforeunload saat render berlangsung agar halaman 100% lolos bfcache PageSpeed!
  function onBeforeUnload(e) {
    setLock(false);
    if (G.state && G.state.job && G.state.job.active) { e.preventDefault(); e.returnValue = ""; }
  }

  function refreshUi() {
    var bar = G.dom.quotaBar; if (!bar) return;
    var q = loadQ(), rem = Math.max(0, CFG.maxDay - q.count);
    var cd = Math.max(0, Math.ceil((q.last + cdSec(q) * 1000 - Date.now()) / 1000));
    var col = rem === 0 ? "#fca5a5" : (rem <= 2 ? "#fde68a" : "#4ade80");
    bar.innerHTML = "Anti-Spam Pro (4 Lapis): <b style='color:" + col + ";'>" + rem + "/" + CFG.maxDay + " hari ini</b> • Maks " + CFG.maxMB + " MB" + (cd > 0 ? " • Tunggu <b>" + cd + "d</b>" : "");
    if (cd > 0 && !coolTimer) {
      coolTimer = setInterval(function () {
        var q2 = loadQ();
        if (Math.ceil((q2.last + cdSec(q2) * 1000 - Date.now()) / 1000) <= 0) { clearInterval(coolTimer); coolTimer = null; }
        refreshUi();
      }, 1000);
    }
  }

  idbSync(null, function (idbQ) { if (idbQ) { saveQ(mergeQ(loadQ(), idbQ)); refreshUi(); } });

  if (CFG.turnstileSiteKey && G.dom.turnstileBox) {
    var s = document.createElement("script"); s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js"; s.async = true;
    s.onload = function () { if (window.turnstile) window.turnstile.render(G.dom.turnstileBox, { sitekey: CFG.turnstileSiteKey, theme: "dark", callback: function (tk) { tsToken = tk; } }); };
    document.head.appendChild(s);
  }

  G.guard = {
    cfg: CFG, refreshUi: refreshUi,
    checkFile: function (file, dur) {
      if (file.size > CFG.maxMB * 1048576) return "File melebihi batas (" + CFG.maxMB + " MB).";
      if (dur > CFG.maxSec) return "Durasi video melebihi batas (" + Math.round(CFG.maxSec / 60) + " menit).";
      return "";
    },
    canStart: function () {
      var q = loadQ(), now = Date.now();
      if (q.maxTs && now + 120000 < q.maxTs) return "Jam perangkat tidak sinkron. Aktifkan tanggal & waktu otomatis.";
      if (q.count >= CFG.maxDay) return "Kuota harian habis (" + CFG.maxDay + "/" + CFG.maxDay + "). Coba lagi besok.";
      var cd = Math.ceil((q.last + cdSec(q) * 1000 - now) / 1000);
      if (cd > 0) return "Anti-spam aktif: tunggu " + cd + " detik sebelum render berikutnya.";
      if (isLockedOther()) return "Ada proses render aktif di tab lain.";
      if (CFG.turnstileSiteKey && !tsToken) return "Selesaikan verifikasi keamanan dulu.";
      return "";
    },
    challenge: function () {
      var q = loadQ();
      if (q.ab === 0 && q.count < 4) return Promise.resolve();
      return new Promise(function (resolve) {
        var lim = q.ab > 0 ? 180000 : 80000, h = 2166136261;
        for (var i = 0; i < lim; i++) h = Math.imul(h ^ (i & 255), 16777619);
        setTimeout(resolve, 40);
      });
    },
    lock: function () {
      startAt = Date.now(); setLock(true);
      window.addEventListener("beforeunload", onBeforeUnload);
    },
    beat: function () { setLock(true); },
    finish: function (ok, wasCancel) {
      setLock(false);
      window.removeEventListener("beforeunload", onBeforeUnload);
      var q = loadQ();
      if (ok) { q.count += 1; q.last = Date.now(); q.ab = Math.max(0, (q.ab || 0) - 1); saveQ(q); }
      else if (wasCancel && startAt && (Date.now() - startAt) < 6000) { q.ab = Math.min(4, (q.ab || 0) + 1); q.last = Date.now(); saveQ(q); }
      refreshUi();
    }
  };
  refreshUi();
})();
