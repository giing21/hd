(function () {
  "use strict";
  var G = window.GiingHD;
  if (!G || !G.dom) return;

  var K_LANG = "ghd_lang_v15";
  var navL = (navigator.language || "en").toLowerCase();
  var saved = "";
  try { saved = localStorage.getItem(K_LANG) || ""; } catch (e) { }
  var lang = (saved === "id" || saved === "en") ? saved : (/^(id|ms)/.test(navL) ? "id" : "en");

  // Beri ruang bawah agar tombol/dropdown tidak tertutup ikon melayang XtGem
  var st = document.createElement("style");
  st.textContent = ".ghd-wrap{padding-bottom:78px!important}.ghd-lang-btn{position:absolute;top:10px;right:10px;padding:4px 9px;border-radius:99px;border:1px solid #334155;background:#0f172a;color:#38bdf8;font-size:11px;font-weight:700;cursor:pointer}.ghd-head{position:relative}";
  document.head.appendChild(st);

  var EN = {
    h1: "AI HD Video & Anti-Blur Studio",
    sub: "Enhance & transcode crisp 60FPS videos for WhatsApp, Reels, and TikTok directly on your device GPU.",
    dropT: "Tap here to select video",
    dropS: "Auto AI 1s Review • WebGPU + Virtual RAM • Max 150 MB",
    reAn: "Open AI Quality Recommendation",
    goBtn: "Start HD Render",
    noBtn: "Cancel Process",
    note: "Do not leave this page until rendering finishes.",
    dlPlay: "Play Result Preview (Optional)",
    mTitle: "Apply AI Recommended Settings?",
    mCancel: "Cancel",
    mApply: "Apply"
  };

  var ID = {
    h1: "AI HD Video & Anti-Burik",
    sub: "Optimalkan video anti-burik & anti-lag untuk WhatsApp, Reels, dan TikTok langsung di browser HP tanpa root.",
    dropT: "Tap di sini untuk pilih video",
    dropS: "Auto-Deteksi AZ / WA / TikTok / IG / FB / CapCut • Maks 150 MB",
    reAn: "Buka Rekomendasi AI",
    goBtn: "Mulai Render HD",
    noBtn: "Batalkan Proses",
    note: "Jangan keluar dari halaman sampai proses selesai.",
    dlPlay: "Putar Preview Hasil (Opsional)",
    mTitle: "Gunakan Setelan Terbaik AI?",
    mCancel: "Batal",
    mApply: "Gunakan"
  };

  var head = G.root ? G.root.querySelector(".ghd-head") : null;
  var btn = null;
  if (head) {
    btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ghd-lang-btn";
    head.appendChild(btn);
    btn.addEventListener("click", function () {
      applyLang(lang === "id" ? "en" : "id");
    });
  }

  function applyLang(l) {
    lang = l === "en" ? "en" : "id";
    try { localStorage.setItem(K_LANG, lang); } catch (e) { }
    var d = lang === "en" ? EN : ID;
    if (btn) btn.textContent = lang === "en" ? "EN • ID" : "ID • EN";
    if (head) {
      var h1 = head.querySelector("h1"), p = head.querySelector("p");
      if (h1) h1.textContent = d.h1;
      if (p) p.textContent = d.sub;
    }
    var dt = G.root.querySelector(".ghd-drop-t"), ds = G.root.querySelector(".ghd-drop-s");
    if (dt) dt.textContent = d.dropT;
    if (ds) ds.textContent = d.dropS;
    if (G.dom.reAnalyzeBtn) G.dom.reAnalyzeBtn.textContent = d.reAn;
    if (G.dom.renderBtn && !G.state.job) G.dom.renderBtn.textContent = d.goBtn;
    if (G.dom.cancelBtn) G.dom.cancelBtn.textContent = d.noBtn;
    var nt = G.root.querySelector(".ghd-note");
    if (nt) nt.textContent = d.note;
    if (G.dom.playResBtn) G.dom.playResBtn.textContent = d.dlPlay;
    var mt = G.root.querySelector(".ghd-m-title");
    if (mt) mt.textContent = d.mTitle;
    if (G.dom.modalCancel) G.dom.modalCancel.textContent = d.mCancel;
    if (G.dom.modalApply) G.dom.modalApply.textContent = d.mApply;
  }

  G.i18n = {
    lang: function () { return lang; },
    isEn: function () { return lang === "en"; },
    t: function (idTxt, enTxt) { return lang === "en" ? enTxt : idTxt; },
    apply: applyLang
  };
  applyLang(lang);
})();
