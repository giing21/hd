(function () {
  "use strict";
  var G = window.GiingHD;
  if (!G || !G.dom) return;

  var K_LANG = "ghd_lang_v15";
  var navL = (navigator.language || "en").toLowerCase();
  var saved = "";
  try { saved = localStorage.getItem(K_LANG) || ""; } catch (e) { }
  var lang = (saved === "id" || saved === "en") ? saved : (/^(id|ms)/.test(navL) ? "id" : "en");

  var st = document.createElement("style");
  st.textContent = ".ghd-wrap{padding-bottom:82px!important}.ghd-lang-btn{position:absolute;top:10px;right:10px;padding:4px 9px;border-radius:99px;border:1px solid #334155;background:#0f172a;color:#38bdf8;font-size:11px;font-weight:700;cursor:pointer;z-index:5}.ghd-head{position:relative}";
  document.head.appendChild(st);

  var MAP = {
    en: {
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
      mApply: "Apply",
      lbl: {
        platformPreset: "Upload Target (Social Media Sweet Spot)",
        resMode: "Resolution (Short Side)",
        fpsMode: "Lock Target FPS",
        bitrateMode: "Target Bitrate (VBR)",
        audioMode: "MP4 Audio (Anti-Mute)",
        engineMode: "Sharpness Engine",
        flowMode: "AI 60FPS / Optical Flow",
        stabMode: "Stabilizer (CPU Worker)",
        ndMode: "Neutral Density Filter",
        filterSelect: "4. HD Quality Profile (Zero-Glitter)",
        txMethod: "Transcode & HD Output Method"
      },
      tgl: {
        aiRtToggle: "AI Real-Time Scene Adaptation",
        aaToggle: "FXAA Anti-Aliasing (Anti-Glitter HUD)",
        hdrToggle: "HDR10 / HLG ACES Tone-Map (Anti-Washout)",
        keepColor: "Preserve Original Editor Colors (CapCut / VN)",
        strictCbr: "Strict CBR Mode (Keep Off for Best VBR)",
        ttIos: "iPhone TikTok Compatibility Mode (iOS)",
        vramOn: "AI Virtual RAM Swap (Android/iOS Boost)"
      }
    },
    id: {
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
      mApply: "Gunakan",
      lbl: {
        platformPreset: "Tujuan Upload (Sweet Spot Sosmed)",
        resMode: "Resolusi (Sisi Pendek)",
        fpsMode: "Lock Target FPS",
        bitrateMode: "Target Bitrate (VBR)",
        audioMode: "Audio MP4 (Anti-Mute)",
        engineMode: "Mesin Ketajaman",
        flowMode: "Mesin AI 60FPS / Flow",
        stabMode: "Stabilizer (CPU Worker)",
        ndMode: "Filter Neutral Density",
        filterSelect: "4. Profil Kualitas HD (Ringan, Bebas Glitter)",
        txMethod: "Metode Transcode & Output HD"
      },
      tgl: {
        aiRtToggle: "AI Pemilihan Real-Time (Per Adegan)",
        aaToggle: "Anti-Aliasing FXAA (Anti-Glitter HUD)",
        hdrToggle: "HDR10 / HLG ACES Tone-Map (Anti-Pucat)",
        keepColor: "Jaga Warna Asli Editor (CapCut / AM / VN)",
        strictCbr: "Mode CBR Strict (Biarkan Mati untuk VBR)",
        ttIos: "Khusus Kompatibilitas TikTok iPhone (iOS)",
        vramOn: "AI Virtual RAM Swap (Android/iOS Boost)"
      }
    }
  };

  var head = G.root ? G.root.querySelector(".ghd-head") : null, btn = null;
  if (head) {
    btn = document.createElement("button");
    btn.type = "button"; btn.className = "ghd-lang-btn"; head.appendChild(btn);
    btn.addEventListener("click", function () { applyLang(lang === "id" ? "en" : "id"); });
  }

  function applyLang(l) {
    lang = l === "en" ? "en" : "id";
    try { localStorage.setItem(K_LANG, lang); } catch (e) { }
    var d = MAP[lang];
    if (btn) btn.textContent = lang === "en" ? "EN • ID" : "ID • EN";
    if (head) {
      var h1 = head.querySelector("h1"), p = head.querySelector("p");
      if (h1) h1.textContent = d.h1; if (p) p.textContent = d.sub;
    }
    var dt = G.root.querySelector(".ghd-drop-t"), ds = G.root.querySelector(".ghd-drop-s");
    if (dt) dt.textContent = d.dropT; if (ds) ds.textContent = d.dropS;
    if (G.dom.reAnalyzeBtn) G.dom.reAnalyzeBtn.textContent = d.reAn;
    if (G.dom.renderBtn && !G.state.job) G.dom.renderBtn.textContent = d.goBtn;
    if (G.dom.cancelBtn) G.dom.cancelBtn.textContent = d.noBtn;
    var nt = G.root.querySelector(".ghd-note"); if (nt) nt.textContent = d.note;
    if (G.dom.playResBtn) G.dom.playResBtn.textContent = d.dlPlay;
    var mt = G.root.querySelector(".ghd-m-title"); if (mt) mt.textContent = d.mTitle;
    if (G.dom.modalCancel) G.dom.modalCancel.textContent = d.mCancel;
    if (G.dom.modalApply) G.dom.modalApply.textContent = d.mApply;

    Object.keys(d.lbl).forEach(function (k) {
      var el = document.querySelector('label[for="ghd_' + k + '"]');
      if (el) el.textContent = d.lbl[k];
    });
    Object.keys(d.tgl).forEach(function (k) {
      var inp = document.getElementById("ghd_" + k);
      var title = inp && inp.parentNode ? inp.parentNode.querySelector("strong,b") : null;
      if (title) title.textContent = d.tgl[k];
    });
  }

  G.i18n = { lang: function () { return lang; }, isEn: function () { return lang === "en"; }, t: function (idTxt, enTxt) { return lang === "en" ? enTxt : idTxt; }, apply: applyLang };
  applyLang(lang);
})();
