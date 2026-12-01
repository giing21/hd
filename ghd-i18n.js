(function () {
  "use strict";
  var G = window.GiingHD;
  if (!G || !G.dom) return;

  var K_LANG = "ghd_lang_v162";
  function detectDeviceLang() {
    var list = (navigator.languages && navigator.languages.length) ? Array.prototype.slice.call(navigator.languages) : [navigator.language || ""];
    var hasId = list.some(function (x) { return /^(id|ms|in)\b/i.test(String(x || "")); });
    var tz = "";
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { }
    var isIdTz = /^Asia\/(Jakarta|Pontianak|Makassar|Ujung_Pandang|Jayapura|Kuala_Lumpur|Kuching|Brunei)$/i.test(tz);
    return (hasId || isIdTz) ? "id" : "en";
  }

  var saved = "";
  try { saved = localStorage.getItem(K_LANG) || ""; } catch (e) { }
  var lang = (saved === "id" || saved === "en") ? saved : detectDeviceLang();

  var st = document.createElement("style");
  st.textContent = ".ghd-wrap{padding-bottom:84px!important}.ghd-head{position:relative;padding-top:38px!important}.ghd-lang-btn{position:absolute;top:10px;right:10px;padding:4px 9px;border-radius:99px;border:1px solid #334155;background:#0f172a;color:#38bdf8;font-size:11px;font-weight:700;cursor:pointer;z-index:5}";
  document.head.appendChild(st);

  var D = {
    en: {
      h1: "AI HD Video & Anti-Blur Studio",
      sub: "Enhance & transcode crisp 60FPS videos for WhatsApp, Reels, and TikTok directly on your device GPU.",
      sec: ["1. Select Video from Gallery", "2. Platform Preset & Bitrate Limit", "3. AI Engine, Stabilizer & ND Filter"],
      dropT: "Tap here to select video",
      dropS: "Auto-Detect AZ / WA / TikTok / IG / FB / CapCut • Max 150 MB",
      reAn: "Open AI Quality Recommendation",
      goBtn: "Start HD Render",
      noBtn: "Cancel Process",
      note: "Do not leave this page until rendering finishes.",
      dlPlay: "Play Result Preview (Optional)",
      resH: "Render Complete! (FastStart • BT.709)",
      stats: ["Initial Size", "Output Size", "FPS, Res & Bitrate", "Engine, Audio & Time"],
      mTitle: "Apply AI Recommended Settings?",
      mCancel: "Cancel",
      mApply: "Apply",
      apiTitle: "Cloud AI Collaboration (Gemini Vision • Optional)",
      apiDesc: "Send 1 tiny frame (~15 KB) for pro auto-analysis. Rendering stays local on GPU.",
      apiKeyPh: "Paste Gemini API Key (AIza...)",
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
      opt: {
        custom: "Custom (Manual Settings)",
        wa_safe: "WhatsApp Status Anti-Blur (720p 30fps • 3.5M)",
        wa_hd: "WhatsApp Status HD (1080p 30fps • 6.5M)",
        reels_60: "Reels / TikTok / Shorts (1080p 60fps • Auto HD)",
        editor_keep: "Keep CapCut / Editor (Orig • +12%)",
        master_local: "Local Gallery Master (1080p 60fps • Auto Max)",
        orig: "Original (Native)",
        auto: "Smart Auto (Keep Source)",
        mute: "Mute (No Audio)",
        balanced: "Balanced HD",
        off: "Off (Original)",
        strong: "Full Active",
        enhanced: "Enhanced Method (Social Safe • Keep 1080p & Bitrate)",
        native: "Full Master / Native (100% Follow Res & Bitrate)",
        hd_wdr: "High Quality HD (HDR10+ / Dolby Vision Look)"
      },
      tgl: {
        aiRtToggle: ["AI Real-Time Scene Adaptation", "Auto-adjust sharpness & deband across bright/dark scenes"],
        aaToggle: ["FXAA Anti-Aliasing (Anti-Glitter HUD)", "Smooth jagged edges & neon shimmer precisely"],
        hdrToggle: ["HDR10 / HLG ACES Tone-Map (Anti-Washout)", "Auto-active on HDR videos; check to force enable"],
        keepColor: ["Preserve Original Editor Colors (CapCut / VN)", "Lock 100% original color LUT without contrast shifts"],
        strictCbr: ["Strict CBR Mode (Keep Off for Best VBR)", "VBR is sharper & stall-free; CBR only for constant bitrate"],
        ttIos: ["iPhone TikTok Compatibility Mode (iOS)", "Lock avc1 L4.2, max 1920px, 60fps & 13M VBR (for iPhone upload)"],
        vramOn: ["AI Virtual RAM Swap (Android/iOS Boost)", ""]
      }
    },
    id: {
      h1: "AI HD Video & Anti-Burik",
      sub: "Optimalkan video anti-burik & anti-lag untuk WhatsApp, Reels, dan TikTok langsung di browser HP tanpa root.",
      sec: ["1. Pilih Video dari Galeri", "2. Preset Platform & Batas Bitrate", "3. Mesin AI, Stabilizer & Filter ND"],
      dropT: "Tap di sini untuk pilih video",
      dropS: "Auto-Deteksi AZ / WA / TikTok / IG / FB / CapCut • Maks 150 MB",
      reAn: "Buka Rekomendasi AI",
      goBtn: "Mulai Render HD",
      noBtn: "Batalkan Proses",
      note: "Jangan keluar dari halaman sampai proses selesai.",
      dlPlay: "Putar Preview Hasil (Opsional)",
      resH: "Render Selesai! (FastStart • BT.709)",
      stats: ["Ukuran Awal", "Ukuran Hasil", "FPS, Res & Bitrate", "Mesin, Audio & Waktu"],
      mTitle: "Gunakan Setelan Terbaik AI?",
      mCancel: "Batal",
      mApply: "Gunakan",
      apiTitle: "Kolaborasi AI Cloud (Gemini Vision • Opsional)",
      apiDesc: "Kirim 1 frame kecil (~15 KB) untuk auto-analisis pro. Render tetap lokal di GPU HP.",
      apiKeyPh: "Tempel Gemini API Key (AIza...)",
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
      opt: {
        custom: "Kustom (Atur Sendiri)",
        wa_safe: "WhatsApp Status Anti-Burik (720p 30fps • 3.5M)",
        wa_hd: "WhatsApp Status HD (1080p 30fps • 6.5M)",
        reels_60: "Reels / TikTok / Shorts (1080p 60fps • Auto HD)",
        editor_keep: "Pertahankan CapCut / Editor (Asli • +12%)",
        master_local: "Master Galeri Lokal (1080p 60fps • Auto Max)",
        orig: "Asli (Native)",
        auto: "Auto Pintar (Jaga Asli)",
        mute: "Tanpa Audio",
        balanced: "HD Seimbang",
        off: "Mati (Original)",
        strong: "Aktif Penuh",
        enhanced: "Enhanced Method (Aman Sosmed • Jaga 1080p & Bitrate)",
        native: "Full Master / Native (100% Ikuti Pilihan Res & Bitrate)",
        hd_wdr: "HD Kualitas Tinggi (HDR10+ / Dolby Vision Look)"
      },
      tgl: {
        aiRtToggle: ["AI Pemilihan Real-Time (Per Adegan)", "Atur ketajaman & deband otomatis saat pindah adegan terang/gelap"],
        aaToggle: ["Anti-Aliasing FXAA (Anti-Glitter HUD)", "Redam tepi bergerigi & kerlipan neon secara presisi"],
        hdrToggle: ["HDR10 / HLG ACES Tone-Map (Anti-Pucat)", "Otomatis aktif jika video HDR terdeteksi; centang untuk paksa aktif"],
        keepColor: ["Jaga Warna Asli Editor (CapCut / AM / VN)", "Kunci 100% LUT warna asli tanpa perubahan kontras"],
        strictCbr: ["Mode CBR Strict (Biarkan Mati untuk VBR)", "VBR lebih tajam & anti-macet; CBR hanya jika butuh bitrate konstan"],
        ttIos: ["Khusus Kompatibilitas TikTok iPhone (iOS)", "Kunci avc1 L4.2, sisi panjang maks 1920px, 60fps & 13M VBR (khusus upload iPhone)"],
        vramOn: ["AI Virtual RAM Swap (Android/iOS Boost)", ""]
      }
    }
  };

  var head = G.root ? G.root.querySelector(".ghd-head") : null, btn = null, busy = false, moTm = 0;
  if (head) {
    btn = document.createElement("button");
    btn.type = "button"; btn.className = "ghd-lang-btn"; head.appendChild(btn);
    btn.addEventListener("click", function () {
      var nxt = lang === "id" ? "en" : "id";
      try { localStorage.setItem(K_LANG, nxt); } catch (e) { }
      applyLang(nxt);
    });
  }

  function swapTxt(el, isEn) {
    if (!el) return;
    var s = el.innerHTML;
    if (isEn) {
      s = s.replace(/Grafis:/g, "Graphics:").replace(/Profil:/g, "Profile:").replace(/GPU &amp; FPS tidur sebelum render/g, "GPU &amp; FPS asleep before render")
        .replace(/Anti-Spam Pro \(4 Lapis\):/g, "Anti-Spam Pro (4-Layer):").replace(/hari ini/g, "today").replace(/Maks /g, "Max ")
        .replace(/Bitrate Ideal:/g, "Ideal Bitrate:").replace(/Output Aktual:/g, "Actual Output:").replace(/Dibatasi TikTok iOS/g, "TikTok iOS Limit")
        .replace(/Virtual RAM OPFS Aktif \(Hemat RAM Fisik/g, "Virtual RAM OPFS Active (Save Physical RAM")
        .replace(/Disimpan lokal di browser kamu saja\./g, "Saved locally in your browser only.").replace(/AI Lokal aktif \(API dilewati\)/g, "Local AI active (API skipped)");
    } else {
      s = s.replace(/Graphics:/g, "Grafis:").replace(/Profile:/g, "Profil:").replace(/GPU &amp; FPS asleep before render/g, "GPU &amp; FPS tidur sebelum render")
        .replace(/Anti-Spam Pro \(4-Layer\):/g, "Anti-Spam Pro (4 Lapis):").replace(/today/g, "hari ini").replace(/Max /g, "Maks ")
        .replace(/Ideal Bitrate:/g, "Bitrate Ideal:").replace(/Actual Output:/g, "Output Aktual:").replace(/TikTok iOS Limit/g, "Dibatasi TikTok iOS")
        .replace(/Virtual RAM OPFS Active \(Save Physical RAM/g, "Virtual RAM OPFS Aktif (Hemat RAM Fisik")
        .replace(/Saved locally in your browser only\./g, "Disimpan lokal di browser kamu saja.").replace(/Local AI active \(API skipped\)/g, "AI Lokal aktif (API dilewati)");
    }
    if (el.innerHTML !== s) el.innerHTML = s;
  }

  function applyLang(l) {
    busy = true;
    lang = l === "en" ? "en" : "id";
    var d = D[lang], isEn = lang === "en";
    if (btn) btn.textContent = isEn ? "EN • ID" : "ID • EN";
    if (head) {
      var h1 = head.querySelector("h1"), p = head.querySelector("p");
      if (h1) h1.textContent = d.h1; if (p) p.textContent = d.sub;
    }
    var lbls = G.root.querySelectorAll(".ghd-card > .ghd-label");
    for (var sIdx = 0; sIdx < d.sec.length && sIdx < lbls.length; sIdx++) lbls[sIdx].textContent = d.sec[sIdx];
    var dt = G.root.querySelector(".ghd-drop-t"), ds = G.root.querySelector(".ghd-drop-s");
    if (dt) dt.textContent = d.dropT; if (ds) ds.textContent = d.dropS;
    if (G.dom.reAnalyzeBtn) G.dom.reAnalyzeBtn.textContent = d.reAn;
    if (G.dom.renderBtn && !G.state.job) G.dom.renderBtn.textContent = d.goBtn;
    if (G.dom.cancelBtn) G.dom.cancelBtn.textContent = d.noBtn;
    var nt = G.root.querySelector(".ghd-note"); if (nt) nt.textContent = d.note;
    if (G.dom.playResBtn) G.dom.playResBtn.textContent = d.dlPlay;
    var rLbl = document.querySelector("#ghd_resultCard .ghd-label"); if (rLbl) rLbl.textContent = d.resH;
    var stSp = document.querySelectorAll("#ghd_resultCard .ghd-stat span");
    for (var j = 0; j < d.stats.length && j < stSp.length; j++) stSp[j].textContent = d.stats[j];
    var mt = G.root.querySelector(".ghd-m-title"); if (mt) mt.textContent = d.mTitle;
    if (G.dom.modalCancel) G.dom.modalCancel.textContent = d.mCancel;
    if (G.dom.modalApply) G.dom.modalApply.textContent = d.mApply;

    Object.keys(d.lbl).forEach(function (k) {
      var el = document.querySelector('label[for="ghd_' + k + '"]');
      if (el) el.textContent = d.lbl[k];
    });
    var opts = G.root.querySelectorAll("select option");
    for (var o = 0; o < opts.length; o++) {
      var v = opts[o].value;
      if (d.opt[v]) opts[o].textContent = d.opt[v];
    }
    Object.keys(d.tgl).forEach(function (k) {
      var inp = document.getElementById("ghd_" + k), box = inp && inp.parentNode;
      if (!box) return;
      var t = box.querySelector("strong,b"), sm = box.querySelector("small");
      if (t) t.textContent = d.tgl[k][0];
      if (sm && d.tgl[k][1]) sm.textContent = d.tgl[k][1];
    });

    var apiOn = document.getElementById("ghd_apiOn"), apiBox = apiOn && apiOn.closest ? apiOn.closest(".ghd-fbox") : null;
    if (apiBox) {
      var aStrong = apiBox.querySelector("strong");
      if (aStrong) aStrong.textContent = d.apiTitle;
      if (apiBox.children[1]) apiBox.children[1].textContent = d.apiDesc;
    }
    var ak = document.getElementById("ghd_apiKey"); if (ak) ak.placeholder = d.apiKeyPh;

    ["ghd_devBar", "ghd_pwrBar", "ghd_quotaBar", "ghd_bpsAdvice", "ghd_vramSt", "ghd_apiSt"].forEach(function (id) {
      swapTxt(document.getElementById(id), isEn);
    });
    if (G.renderSeoLang) G.renderSeoLang(lang);
    setTimeout(function () { busy = false; }, 15);
  }

  if (typeof MutationObserver !== "undefined" && G.root) {
    new MutationObserver(function () {
      if (busy) return;
      clearTimeout(moTm);
      moTm = setTimeout(function () { applyLang(lang); }, 60);
    }).observe(G.root, { childList: true, subtree: true });
  }

  G.i18n = { lang: function () { return lang; }, isEn: function () { return lang === "en"; }, t: function (idTxt, enTxt) { return lang === "en" ? enTxt : idTxt; }, apply: applyLang };
  applyLang(lang);
})();
