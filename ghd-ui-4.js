(function () {
  "use strict";
  var G = window.GiingHD;
  if (!G || !G.dom || !G.dom.platformPreset) return;
  var dom = G.dom, st = G.state, fn = G.fn, flt = G.filterState;

  function updateBps() {
    if (!dom.bpsAdvice) return;
    var r = dom.resMode.value, fps = parseInt(dom.fpsMode.value, 10) || 60, bm = dom.bitrateMode.value;
    var baseD = st.meta.w ? fn.dims(st.meta.w, st.meta.h, r, dom.engineMode.value === "ai_upscale" || r === "1440") : null;
    var baseBps = (G.engTools && baseD) ? G.engTools.bps(bm, baseD.w, baseD.h, fps, st.meta.mbps) : 0;
    var sp = (baseD && G.methods && G.methods.resolveSpec) ? G.methods.resolveSpec(baseD, fps, baseBps, bm) : { d: baseD, fps: fps, bps: baseBps, note: "" };
    var out = sp.d;
    var mp = out ? Math.max(0.45, (out.w * out.h) / 2073600) : (r === "720" ? 0.5 : (r === "1440" ? 1.78 : 1));
    var fMul = sp.fps >= 90 ? 1.45 : (sp.fps <= 30 ? 0.65 : 1);
    var lo = +(8 * mp * fMul).toFixed(1), hi = +(15 * mp * fMul).toFixed(1);
    dom.bpsAdvice.innerHTML =
      "Bitrate Ideal: <b style='color:#22c55e;'>" + lo + "–" + hi + " Mbps VBR</b>" +
      (out ? " • Output: <b>" + out.w + "x" + out.h + " " + sp.fps + "fps</b>" : "") +
      (sp.bps ? " • Target: <b style='color:#38bdf8;'>" + (sp.bps / 1e6).toFixed(1) + "M</b>" : "") +
      (sp.note ? " <span style='color:#fde68a;'>(" + sp.note + ")</span>" : "");
  }
  G.updateBps = updateBps;

  function applyP(p) {
    dom.resMode.value = p.res; dom.fpsMode.value = p.fps; dom.bitrateMode.value = p.bps;
    dom.audioMode.value = p.audio; dom.engineMode.value = p.engine; dom.flowMode.value = p.flow;
    dom.stabMode.value = p.stab; dom.ndMode.value = p.nd;
    dom.strictCbr.checked = !!p.cbr; dom.keepColor.checked = !!p.keepColor;
    if (dom.aaToggle) dom.aaToggle.checked = p.aa !== false;
    if (dom.aiRtToggle) dom.aiRtToggle.checked = p.aiRt !== false;
    if (dom.hdrToggle && p.hdr !== undefined) dom.hdrToggle.checked = !!p.hdr;
    if (p.fltId !== undefined) { dom.filterSelect.value = String(p.fltId); syncFlt(); }
    updateBps();
  }

  dom.platformPreset.addEventListener("change", function () { var p = G.PRESETS[dom.platformPreset.value]; if (p) { applyP(p); fn.alert(dom.statusAlert, "Preset: " + p.name); } });
  dom.resMode.addEventListener("change", function () { dom.platformPreset.value = "custom"; updateBps(); });
  dom.bitrateMode.addEventListener("change", function () { dom.platformPreset.value = "custom"; updateBps(); });
  dom.engineMode.addEventListener("change", updateBps);
  dom.fpsMode.addEventListener("change", function () {
    dom.platformPreset.value = "custom"; updateBps();
    fn.alert(dom.statusAlert, parseInt(dom.fpsMode.value, 10) > 60 ? "Info: WA/TikTok/Reels max 60 FPS. 90/120 FPS untuk galeri lokal." : "");
  });
  dom.flowMode.addEventListener("change", function () { if (dom.flowMode.value === "ai60" && parseInt(dom.fpsMode.value, 10) < 60) { dom.fpsMode.value = "60"; updateBps(); } });
  if (dom.aaToggle) dom.aaToggle.addEventListener("change", function () { dom.engineMode.dispatchEvent(new Event("change")); });

  function syncFlt() {
    var id = parseInt(dom.filterSelect.value, 10) || 0, pct = parseInt(dom.filterStr.value, 10) || 80;
    var s = Math.max(0.15, Math.min(1, pct / 100)), item = G.FILTERS[0];
    for (var i = 0; i < G.FILTERS.length; i++) if (G.FILTERS[i].id === id) { item = G.FILTERS[i]; break; }
    flt.id = id; flt.str = id ? s : 0; flt.name = item.name;
    dom.fltDesc.textContent = item.desc; dom.fltStrVal.textContent = pct + "%";
    dom.fltStrWrap.style.display = id ? "block" : "none";
    dom.fltBadge.textContent = id ? item.name.split(" (")[0] : "None";
    dom.fltBadge.style.color = id ? "#22c55e" : "#94a3b8";
  }
  dom.filterSelect.addEventListener("change", syncFlt);
  dom.filterStr.addEventListener("input", syncFlt);
  syncFlt(); updateBps();

  function openModal() {
    if (!st.rec) return;
    var r = st.rec, c = r.cfg, sc = st.meta.scan;
    var out = fn.dims(st.meta.w, st.meta.h, c.res, c.engine === "ai_upscale");
    var tgt = G.engTools ? (G.engTools.bps(c.bps, out.w, out.h, parseInt(c.fps, 10) || 60, st.meta.mbps) / 1e6).toFixed(1) : c.bps;
    dom.modalBadge.textContent = r.badge; dom.modalReason.textContent = r.reason;
    dom.modalSpecs.innerHTML =
      "<div>Source: <b style='color:#38bdf8;'>" + (r.srcLabel || "General") + "</b></div>" +
      "<div>Output &amp; Target: <b>" + out.w + "x" + out.h + " • " + c.fps + " FPS • " + tgt + " Mbps VBR</b></div>" +
      "<div>AI Profile &amp; FXAA: <b>" + G.FILTERS[c.fltId || 0].name + " • " + (c.aa ? "FXAA On" : "Off") + "</b></div>" +
      (sc ? "<div>Review 1s: <b>Light " + Math.round(sc.luma * 100) + "% • Detail " + Math.round(sc.edge * 100) + "% • Motion " + Math.round(sc.mot * 100) + "%</b></div>" : "");
    dom.autoModal.classList.add("show");
  }

  async function buildRec(file, sc) {
    var w = st.meta.w, h = st.meta.h, dur = Math.max(st.meta.dur, 0.5);
    var mbps = (file.size * 8) / (dur * 1e6), mp = Math.max((w * h) / 1e6, 0.2), mpm = mbps / mp, sh = Math.min(w, h);
    var src = G.detectSource ? G.detectSource(file, st.meta) : { id: "gen", label: "General", preset: "reels_60", fltId: 1, aa: true, stab: "off", flow: "0", keepColor: false, aiRt: true, note: "" };
    var isDark = sc && (sc.dark > 0.44 || sc.luma < 0.28);
    var isGame = src.id === "screen" || (sc && sc.edge > 0.11 && !isDark);

    st.meta.mbps = mbps; st.meta.scan = sc;
    st.meta.sharpAuto = mpm < 1.5 || mbps < 2.5 ? 0.78 : (mpm < 3.2 ? 0.56 : 0.40);

    var cfg = Object.assign({}, G.PRESETS[src.preset] || G.PRESETS.reels_60);
    cfg.res = sh >= 1080 ? "orig" : "1080";
    if (src.preset !== "wa_safe" && src.preset !== "wa_hd") cfg.bps = "auto";
    cfg.fltId = src.id === "editor" ? 0 : (isDark ? 3 : (isGame ? 2 : (mpm < 2 ? 4 : src.fltId)));
    cfg.aa = src.aa; cfg.stab = (src.id === "cam" && sc && sc.mot > 0.45) ? "auto" : src.stab;
    cfg.flow = src.flow; cfg.keepColor = src.keepColor; cfg.aiRt = src.aiRt; cfg.hdr = false;

    var badge = "AI Detect: " + src.label, reason = src.note + " (" + w + "x" + h + ", " + mbps.toFixed(1) + " Mbps).";
    var tag = isDark ? "Dark / Stage" : (isGame ? "Game / Detail" : (mpm < 2 ? "Anti-Blur" : "HD Crisp"));

    if (G.aiApi && G.aiApi.enabled() && sc && sc.snapB64) {
      dom.metaQual.textContent = "Gemini Vision...";
      var gRes = await G.aiApi.analyze(file, st.meta, src, sc.snapB64);
      if (gRes) {
        if (typeof gRes.fltId === "number" && gRes.fltId >= 0 && gRes.fltId <= 4) cfg.fltId = gRes.fltId;
        if (typeof gRes.aa === "boolean") cfg.aa = gRes.aa;
        if (typeof gRes.hdr === "boolean") cfg.hdr = gRes.hdr;
        if (gRes.tag) tag = gRes.tag;
        badge = "Gemini Vision + " + src.label;
        if (gRes.reason) reason = gRes.reason;
      }
    }

    dom.metaBps.textContent = mbps.toFixed(1) + " Mbps";
    dom.metaSource.textContent = src.label;
    dom.metaQual.textContent = tag;
    updateBps();

    st.rec = { key: src.preset, cfg: cfg, srcLabel: src.label, badge: badge, reason: reason };
    if (st.supported) dom.renderBtn.disabled = false;
    openModal();
  }

  dom.modalApply.addEventListener("click", function () { if (st.rec) { dom.platformPreset.value = st.rec.key; applyP(st.rec.cfg); } dom.autoModal.classList.remove("show"); });
  dom.modalCancel.addEventListener("click", function () { dom.autoModal.classList.remove("show"); });
  dom.reAnalyzeBtn.addEventListener("click", openModal);

  if (typeof VideoEncoder !== "undefined" && typeof VideoFrame !== "undefined") st.supported = true;
  else fn.alert(dom.browserAlert, "Browser does not support WebCodecs. Use latest Chrome or Safari.");

  dom.playResBtn.addEventListener("click", function () { if (!st.resultUrl) return; dom.resultVideo.src = st.resultUrl; dom.resultVideo.load(); dom.resultVidBox.classList.add("show"); dom.playResBtn.style.display = "none"; });

  function onFile(file) {
    if (st.job) return;
    fn.alert(dom.statusAlert, ""); dom.autoModal.classList.remove("show");
    if (!file || !file.type || file.type.indexOf("video") !== 0) { fn.alert(dom.statusAlert, "Select a valid video file."); return; }
    fn.unloadPreview(); fn.unloadResult(); dom.resultCard.classList.remove("show");
    st.file = file; dom.renderBtn.disabled = true; st.previewUrl = URL.createObjectURL(file);
    dom.fileName.textContent = file.name; dom.metaSize.textContent = fn.bytes(file.size);
    dom.metaDur.textContent = dom.metaRes.textContent = "..."; dom.metaQual.textContent = "Review 1s..."; dom.metaSource.textContent = "Scanning...";
    dom.fileInfo.classList.add("show");

    var handled = false, metaTm = 0;
    function proceed() {
      if (handled) return; handled = true; clearTimeout(metaTm);
      st.meta.w = dom.previewVideo.videoWidth || 1080;
      st.meta.h = dom.previewVideo.videoHeight || 1920;
      st.meta.dur = (isFinite(dom.previewVideo.duration) && dom.previewVideo.duration > 0) ? dom.previewVideo.duration : 10;
      dom.metaRes.textContent = st.meta.w + "x" + st.meta.h; dom.metaDur.textContent = fn.time(st.meta.dur);
      var gErr = G.guard ? G.guard.checkFile(file, st.meta.dur) : "";
      if (gErr) { fn.unloadPreview(); fn.alert(dom.statusAlert, gErr); return; }
      if (file.size >= 30 * 1048576) fn.unloadPreview(); else dom.previewBox.classList.add("show");
      if (G.scanVideo1s) G.scanVideo1s(file, st.meta, function (sc) { buildRec(file, sc); });
      else buildRec(file, null);
    }

    // Pasang listener SEBELUM src & load() + fallback 2.5s agar 100% muncul di upload pertama!
    dom.previewVideo.onloadedmetadata = proceed;
    dom.previewVideo.onerror = function () { if (!handled) { clearTimeout(metaTm); fn.unloadPreview(); fn.alert(dom.statusAlert, "Failed to read video."); } };
    metaTm = setTimeout(proceed, 2500);
    dom.previewVideo.src = st.previewUrl;
    dom.previewVideo.load();
  }

  dom.videoInput.addEventListener("change", function (e) {
    var f = e.target.files && e.target.files[0];
    if (f) onFile(f);
    try { e.target.value = ""; } catch (x) { }
  });
  dom.uploadZone.addEventListener("dragover", function (e) { e.preventDefault(); dom.uploadZone.classList.add("over"); });
  dom.uploadZone.addEventListener("dragleave", function () { dom.uploadZone.classList.remove("over"); });
  dom.uploadZone.addEventListener("drop", function (e) { e.preventDefault(); dom.uploadZone.classList.remove("over"); if (e.dataTransfer.files[0]) onFile(e.dataTransfer.files[0]); });
})();
      
