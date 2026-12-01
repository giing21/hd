(function () {
  "use strict";
  var G = window.GiingHD;
  if (!G || !G.dom || !G.createGPU || !G.engTools || !G.engTools.encodeAudio) return;

  var dom = G.dom, st = G.state, fn = G.fn, T = G.engTools;
  var MM = { off: 0, balanced: 1, editor_keep: 2, ai_upscale: 3 };
  G.engReady = true;

  function tr(idTxt, enTxt) { return G.i18n ? G.i18n.t(idTxt, enTxt) : idTxt; }

  dom.cancelBtn.addEventListener("click", function () {
    if (!st.job) return;
    st.job.canceled = true;
    if (st.job.gov) { st.job.gov.stop(); st.job.gov = null; }
    fn.cleanup(st.job);
    if (G.boost) G.boost.setActive(false);
    if (G.guard) G.guard.finish(false, true);
    dom.progressWrap.classList.remove("show"); fn.resetBtn();
    fn.alert(dom.statusAlert, tr("Proses render dibatalkan.", "Render process canceled."));
  });

  dom.renderBtn.addEventListener("click", function () {
    if (!st.file || st.job || !st.supported) return;
    if (typeof Mp4Muxer === "undefined") { fn.alert(dom.statusAlert, tr("Library MP4 sedang dimuat, tunggu 2 detik.", "MP4 library loading, wait 2s.")); return; }
    if (G.guard) { var ge = G.guard.canStart(); if (ge) { fn.alert(dom.statusAlert, ge); return; } }
    dom.autoModal.classList.remove("show");
    runRender(false);
  });

  async function runRender(safeRetry) {
    if (!safeRetry) fn.alert(dom.statusAlert, "");
    dom.resultCard.classList.remove("show");
    fn.unloadPreview(); fn.unloadResult();
    if (G.guard) { G.guard.lock(); if (G.guard.challenge) await G.guard.challenge(); }
    if (G.boost) G.boost.setActive(true);

    var dev = G.device || { api: "WebGL", qMax: 5, initRate: 1.0, setPower: function () { } };
    var rm = dom.resMode.value, ek = dom.engineMode.value, bm = dom.bitrateMode.value;
    var baseD = fn.dims(st.meta.w, st.meta.h, rm, ek === "ai_upscale" || rm === "1440");
    var baseFps = parseInt(dom.fpsMode.value, 10) || 60;
    var baseBps = T.bps(bm, baseD.w, baseD.h, baseFps, st.meta.mbps);
    var sp = (G.methods && G.methods.resolveSpec)
      ? G.methods.resolveSpec(baseD, baseFps, baseBps, bm)
      : { d: baseD, fps: baseFps, bps: baseBps, cfg: { mode: "enhanced", enhanced: true, iosTikTok: false, wdrLocal: false, useVram: true } };

    var d = sp.d, fps = sp.fps, bps = sp.bps, mCfg = sp.cfg;
    var mNum = MM[ek] !== undefined ? MM[ek] : 3;
    var flRaw = dom.flowMode.value, isAi60 = flRaw === "ai60", flw = safeRetry ? 0 : (isAi60 ? 1.05 : (parseFloat(flRaw) || 0));
    var stab = safeRetry ? "off" : dom.stabMode.value, nd = parseFloat(dom.ndMode.value) || 0, am = dom.audioMode.value;
    var cbr = (safeRetry || mCfg.iosTikTok) ? false : dom.strictCbr.checked, keep = dom.keepColor.checked;
    var aaOn = dom.aaToggle ? dom.aaToggle.checked : true, aiRt = !safeRetry && dom.aiRtToggle && dom.aiRtToggle.checked;
    var hdrOn = (dom.hdrToggle && dom.hdrToggle.checked) || mCfg.wdrLocal;
    var sh = st.meta.sharpAuto || 0.55, wall0 = performance.now(), curPct = 2;

    dom.renderBtn.disabled = true; dom.renderBtn.textContent = tr("Sedang Memproses...", "Processing...");
    dom.cancelBtn.classList.add("show"); dom.videoInput.disabled = true; dom.progressWrap.classList.add("show");
    fn.progress(2, "0s • " + tr("Sedang diproses", "Processing"));

    var job = { active: true, canceled: false, abortOffline: false, gpuLost: false, gov: null, uiTick: null, wd: null, rafId: null, vfcId: null, gpu: null, cpu: null, video: null, videoUrl: null, vDec: null, vEnc: null, aEnc: null, wakeLock: null };
    st.job = job; var pg = null;
    var gov = G.gov ? G.gov.create(job) : null;
    job.gov = gov;
    if (navigator.wakeLock && navigator.wakeLock.request) navigator.wakeLock.request("screen").then(function (l) { if (job.active) job.wakeLock = l; else l.release(); }).catch(function () { });

    job.uiTick = setInterval(function () {
      if (!job.active) return;
      if (!G.boost || !G.boost.isScrolling()) fn.progress(curPct, fn.fmtDur((performance.now() - wall0) / 1000) + " • " + tr("Sedang diproses", "Processing"));
      if (G.guard) G.guard.beat();
    }, 1000);

    try {
      var safeL42 = mCfg.iosTikTok || (mCfg.mode === "enhanced" && (d.w * d.h) <= 2211840);
      var vCfg = await T.pickV(d.w, d.h, fps, bps, cbr, safeL42);
      if (!vCfg) throw new Error(tr("Encoder H.264 tidak mendukung resolusi/FPS ini.", "H.264 encoder does not support this resolution/FPS."));
      if (!job.active) return;

      curPct = 6;
      var aud = await T.encodeAudio(st.file, st.meta.dur, am, job);
      if (!job.active) return;

      pg = G.vram ? G.vram.createTarget(mCfg.useVram) : T.paged();
      var mo = { target: pg.target, video: { codec: "avc", width: d.w, height: d.h }, fastStart: false, firstTimestampBehavior: "offset" };
      if (aud.cfg && aud.packets.length) mo.audio = { codec: "aac", numberOfChannels: aud.cfg.numberOfChannels, sampleRate: aud.cfg.sampleRate };
      var mux = new Mp4Muxer.Muxer(mo);
      if (aud.cfg && aud.packets.length) {
        if (aud.raw) {
          var aMeta = { decoderConfig: { codec: "mp4a.40.2", numberOfChannels: aud.cfg.numberOfChannels, sampleRate: aud.cfg.sampleRate, description: aud.cfg.description } };
          for (var ai = 0; ai < aud.packets.length; ai++) { var p = aud.packets[ai]; mux.addAudioChunkRaw(p.d, "key", p.t, p.dur, ai === 0 ? aMeta : undefined); }
        } else { for (var bi = 0; bi < aud.packets.length; bi++) mux.addAudioChunk(aud.packets[bi].c, aud.packets[bi].m); }
        aud.packets.length = 0;
      }

      var gpu = (!safeRetry && G.createWebGPU) ? await G.createWebGPU(d.w, d.h, function () { if (gov) gov.onGpuLost(); }) : null;
      if (!job.active) { if (gpu && gpu.destroy) gpu.destroy(); if (pg) pg.clear(); return; }
      if (!gpu) gpu = G.createGPU(d.w, d.h);
      var cpu = G.createCpuEngine ? G.createCpuEngine(stab, flw > 0 || aiRt, st.meta.w, st.meta.h) : { push: function () { return { x: 0, y: 0, zoom: 1, cut: false }; }, destroy: function () { } };
      job.gpu = gpu; job.cpu = cpu;
      dev.setPower("active", d.w + "x" + d.h + " • " + (gpu.isWebGPU ? "WebGPU" : dev.api) + (mCfg.useVram ? " • VRAM" : "") + ' • <span id="ghd_uiFps">UI 60 FPS</span>');

      var encErr = null, inOffline = true, resolveRt = null, rejectRt = null;
      var vEnc = new VideoEncoder({ output: function (c, m) { if (job.active) mux.addVideoChunk(c, T.bt709(m)); }, error: function (e) { encErr = e; } });
      job.vEnc = vEnc; vEnc.configure(vCfg);

      var f0 = false, t0 = 0, pT = 0, idx = 0, kInt = fps * 2, dUs = Math.round(1e6 / fps);
      var ss = { x: 0, y: 0, zoom: 1, cut: false }, pz = false, qLim = Math.max(5, dev.qMax);

      if (G.createWatchdog) {
        job.wd = G.createWatchdog({
          job: job, dur: st.meta.dur, isOffline: function () { return inOffline; },
          onNote: function (m) { fn.alert(dom.statusAlert, m); },
          onFinishTail: function () { if (resolveRt) resolveRt(); },
          onNudge: function (n) {
            pz = false;
            if (job.video && !job.video.ended) { try { job.video.currentTime = Math.min(st.meta.dur - 0.05, job.video.currentTime + 0.05); job.video.play().catch(function () { }); } catch (e) { } }
            fn.alert(dom.statusAlert, "AI Auto-Fix (" + n + "/3)...");
          },
          onFatal: function () { if (rejectRt) rejectRt(new Error("STALL")); }
        });
      }

      function slot(i, al, fa) {
        if (!job.active || encErr || job.gpuLost) return;
        if (gov) gov.start();
        var dyn = (aiRt && G.evalAiRt) ? G.evalAiRt(ss, sh, G.filterState, aaOn, keep) : { sharp: sh, aa: aaOn };
        var rp = { sx: ss.x, sy: ss.y, zoom: ss.zoom, mode: mNum, sharp: dyn.sharp, keepColor: keep, flowAmt: ss.cut ? 0 : fa, flowAlpha: ss.cut ? 1 : al, nd: nd, aa: dyn.aa, hdr: hdrOn, fltId: dyn.fltId, fltStr: dyn.fltStr };
        if (gov) gov.tune(rp);
        gpu.render(rp);
        var vf = new VideoFrame(gpu.canvas, { timestamp: Math.round(i * 1e6 / fps), duration: dUs });
        try { vEnc.encode(vf, { keyFrame: (i % kInt) === 0 }); } finally { vf.close(); if (gov) gov.end(); }
      }

      function pushF(src, mt) {
        if (!job.active || encErr) return;
        if (job.gpuLost) { encErr = new Error("GPU_LOST"); job.abortOffline = true; if (rejectRt) rejectRt(encErr); return; }
        if (job.wd) job.wd.touch(mt);
        if (!f0) { f0 = true; t0 = pT = mt; gpu.upload(src); ss = cpu.push(src); slot(0, 1, 0); idx = 1; }
        else if (mt > pT + 0.0005) {
          gpu.upload(src); ss = cpu.push(src);
          var rP = pT - t0, rC = mt - t0, sp = rC - rP, lim = Math.min(8, Math.ceil(fps / 6)), lp = 0;
          var effFlw = (isAi60 && sp <= (1.15 / fps)) ? 0 : flw;
          while ((idx / fps) <= rC + 0.0002 && lp < lim) { slot(idx, sp > 0.0001 ? Math.max(0, Math.min(1, ((idx / fps) - rP) / sp)) : 1, effFlw); idx++; lp++; }
          // Smart VFR Gap-Skip: jika rekaman layar diam panjang, lompati frame identik agar tidak fast-forward burst
          if ((idx / fps) < rC - (1 / fps)) idx = Math.floor(rC * fps);
          pT = mt;
        }
        if (st.meta.dur > 0) curPct = Math.min(95, 10 + Math.round((mt / st.meta.dur) * 85));
      }

      var usedOff = false;
      if (!safeRetry && G.decodeOffline) usedOff = await G.decodeOffline(st.file, st.meta, job, qLim, pushF, function () { hdrOn = true; });
      inOffline = false;

      if (!usedOff && job.active && !encErr && !job.gpuLost) {
        var vid = document.createElement("video");
        vid.muted = true; vid.playsInline = true; vid.preload = "auto";
        vid.style.cssText = "position:fixed;width:2px;height:2px;opacity:.001;pointer-events:none;left:-9999px;top:0;";
        document.body.appendChild(vid);
        var vu = URL.createObjectURL(st.file); job.video = vid; job.videoUrl = vu; vid.src = vu;
        await new Promise(function (ok, ko) { vid.onloadeddata = ok; vid.onerror = function () { ko(new Error("Video load error.")); }; vid.load(); });
        if (!job.active) return;

        var curR = (Math.max(d.w, d.h) >= 2400 || fps >= 90) ? Math.min(dev.initRate, 0.75) : dev.initRate, calm = 0;
        vid.playbackRate = curR;
        var adapt = function (mt) {
          if (!job.active || pz || vid.paused || vid.ended) return;
          if (st.meta.dur > 0 && mt > st.meta.dur - 1.5) return;
          if (vEnc.encodeQueueSize >= qLim) {
            calm = 0; pz = true; vid.pause();
            if (curR > 0.5) { curR = Math.max(0.5, +(curR - 0.15).toFixed(2)); vid.playbackRate = curR; }
            var t0w = performance.now();
            (function w() {
              if (!job.active) return;
              if (vEnc.encodeQueueSize <= Math.max(2, qLim - 3) || (performance.now() - t0w) > 350) { pz = false; if (!vid.ended) vid.play().catch(function () { }); }
              else setTimeout(w, 12);
            })();
          } else if (vEnc.encodeQueueSize <= 2 && curR < 1.0 && ++calm >= 40) { calm = 0; curR = Math.min(1.0, +(curR + 0.1).toFixed(2)); vid.playbackRate = curR; }
        };
        var onF = function (now, moObj) {
          if (!job.active || encErr) return;
          var mt = (moObj && typeof moObj.mediaTime === "number") ? moObj.mediaTime : vid.currentTime;
          pushF(vid, mt); adapt(mt);
          if (!vid.ended && job.active) {
            if (vid.requestVideoFrameCallback) job.vfcId = vid.requestVideoFrameCallback(onF);
            else job.rafId = requestAnimationFrame(function (t) { onF(t, null); });
          }
        };
        await new Promise(function (ok, ko) {
          resolveRt = ok; rejectRt = ko;
          vid.onended = ok; vid.onerror = function () { ko(new Error("Decoder stopped.")); };
          if (vid.requestVideoFrameCallback) job.vfcId = vid.requestVideoFrameCallback(onF);
          else job.rafId = requestAnimationFrame(function (t) { onF(t, null); });
          vid.play().catch(function () { ko(new Error("Tap Start Render again.")); });
        });
      }

      if (!job.active) return;
      if (encErr) throw encErr;

      curPct = 97;
      if (gov) { gov.stop(); job.gov = null; }
      if (job.wd) { job.wd.stop(); job.wd = null; }
      await vEnc.flush(); vEnc.close(); job.vEnc = null;
      if (G.boost) G.boost.setActive(false);
      fn.cleanup(job);
      mux.finalize();
      if (pg.flushSwap) await pg.flushSwap();
      var tot = pg.size(), swMB = pg.swappedMB ? pg.swappedMB() : 0;
      var fsRes = G.fastStartBlob ? await G.fastStartBlob(pg) : { blob: pg.toBlob(), fast: false };
      var blob = fsRes.blob; mux = pg = null;
      var df = Math.max(st.meta.dur || 0, idx / fps, 0.1), totW = (performance.now() - wall0) / 1000;
      if (G.guard) G.guard.finish(true, false);

      setTimeout(function () {
        st.resultUrl = URL.createObjectURL(blob);
        var dt = new Date(), tg = (dt.getHours() < 10 ? "0" : "") + dt.getHours() + (dt.getMinutes() < 10 ? "0" : "") + dt.getMinutes();
        var wm = "giing.mobie.in_" + (mCfg.iosTikTok ? "TikTok_iOS_" : "HD_") + Math.min(d.w, d.h) + "p_" + fps + "fps_" + tg + ".mp4";
        fn.progress(100, fn.fmtDur(totW) + " • " + tr("Selesai", "Done"));
        dom.resOrigSize.textContent = fn.bytes(st.file.size); dom.resNewSize.textContent = fn.bytes(blob.size);
        dom.resSpec.textContent = (idx / df).toFixed(1) + " FPS • " + d.w + "x" + d.h + " • " + ((tot * 8) / (df * 1e6)).toFixed(1) + "M";
        dom.resFormat.textContent = (gpu.isWebGPU ? "WebGPU" : (usedOff ? "Turbo" : "RT")) + (swMB > 0 ? " • VRAM " + swMB + "M" : "") + " • " + (aud.cfg ? aud.cfg.label : "Mute") + " • " + fn.fmtDur(totW);
        dom.downloadBtn.href = st.resultUrl; dom.downloadBtn.download = wm;
        dom.downloadBtn.style.cssText = "overflow-wrap:anywhere;word-break:break-word;line-height:1.35;";
        dom.downloadBtn.innerHTML = 'Download MP4 HD (' + fn.bytes(blob.size) + ')<span style="display:block;font-size:11px;font-weight:600;opacity:.85;margin-top:2px;">' + wm + "</span>";
        if (aud.skipped) fn.alert(dom.statusAlert, tr("Video selesai, audio dilewati (non-MP4 >48 MB / tanpa audio).", "Video done, audio skipped (non-MP4 >48MB or silent)."));
        dom.resultCard.classList.add("show"); fn.resetBtn(); dom.resultCard.scrollIntoView({ behavior: "smooth" });
      }, 220);
    } catch (er) {
      var cnl = job.canceled;
      if (gov) { gov.stop(); job.gov = null; }
      if (pg) { pg.clear(); pg = null; }
      if (G.boost) G.boost.setActive(false);
      fn.cleanup(job);
      if (!cnl && !safeRetry) {
        fn.alert(dom.statusAlert, "AI Auto-Fix: Safe WebGL2 VBR...");
        setTimeout(function () { runRender(true); }, 350);
        return;
      }
      if (G.guard) G.guard.finish(false, false);
      dom.progressWrap.classList.remove("show"); fn.resetBtn();
      if (!cnl) fn.alert(dom.statusAlert, er && er.message ? er.message : tr("Render gagal. Coba turunkan resolusi.", "Render failed. Try lowering resolution."));
    }
  }
})();
