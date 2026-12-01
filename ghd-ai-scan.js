(function () {
  "use strict";
  var G = window.GiingHD;
  if (!G) return;

  G.evalAiRt = function (ss, baseSh, baseFlt, baseAa, keep) {
    if (!ss) return { sharp: baseSh, aa: baseAa };
    var sh = baseSh, fId = baseFlt.id, fStr = baseFlt.str, aa = baseAa;
    var dark = ss.dark > 0.44 || ss.luma < 0.28;
    var highEdge = ss.edge > 0.11;
    if (fId === 0 && !keep) {
      if (dark) { fId = 3; fStr = 0.62; sh = baseSh * 0.75; }
      else if (highEdge) { fId = 2; fStr = 0.58; sh = baseSh * 0.90; aa = true; }
      else { fId = 1; fStr = 0.55; }
    } else if (dark) {
      sh = baseSh * 0.74; fStr = fStr * 0.82;
    }
    if (ss.mot > 0.52) sh *= 0.85;
    return { sharp: sh, fltId: fId, fltStr: fStr, aa: aa };
  };

  G.scanVideo1s = function (file, meta, onDone) {
    var dev = G.device;
    if (dev) dev.setPower("scan", G.i18n ? G.i18n.t("Memindai 1 detik awal video...", "Scanning first 1s of video...") : "Memindai 1 detik awal video...");
    var W = 160, H = 90, c = document.createElement("canvas"); c.width = W; c.height = H;
    var ctx = c.getContext("2d", { willReadFrequently: true }) || c.getContext("2d");
    var tv = document.createElement("video"); tv.muted = true; tv.playsInline = true; tv.preload = "auto";
    var url = URL.createObjectURL(file);
    var maxT = Math.max(0.2, Math.min(1.0, (meta.dur || 1) - 0.05));
    var pts = [Math.min(0.15, maxT * 0.2), Math.min(0.55, maxT * 0.55), Math.min(0.95, maxT * 0.92)];
    var prev = null, sumL = 0, sumD = 0, sumE = 0, sumM = 0, nOk = 0, done = false, snapB64 = null;

    function finish() {
      if (done) return; done = true;
      try { tv.pause(); tv.removeAttribute("src"); tv.load(); URL.revokeObjectURL(url); } catch (e) { }
      c.width = c.height = 1;
      if (dev) dev.setPower("standby");
      var k = Math.max(1, nOk);
      onDone({ luma: sumL / k, dark: sumD / k, edge: sumE / k, mot: nOk > 1 ? sumM / (nOk - 1) : 0.15, snapB64: snapB64 });
    }

    function measure() {
      try {
        ctx.drawImage(tv, 0, 0, W, H);
        if (!snapB64) {
          try { snapB64 = c.toDataURL("image/jpeg", 0.65).split(",")[1] || null; } catch (e) { }
        }
        var d = ctx.getImageData(0, 0, W, H).data, g = new Uint8Array(W * H);
        var lS = 0, dC = 0, eS = 0, mS = 0;
        for (var i = 0, p = 0; i < g.length; i++, p += 4) {
          var y = (d[p] * 77 + d[p + 1] * 150 + d[p + 2] * 29) >> 8;
          g[i] = y; lS += y; if (y < 48) dC++;
          if (i > W && (i % W) > 0) { var dx = Math.abs(y - g[i - 1]), dy = Math.abs(y - g[i - W]); if (dx + dy > 36) eS++; }
          if (prev) mS += Math.abs(y - prev[i]);
        }
        sumL += lS / (g.length * 255); sumD += dC / g.length; sumE += eS / g.length;
        if (prev) sumM += Math.min(1, (mS / g.length) / 28);
        prev = g; nOk++;
      } catch (e) { }
    }

    var idx = 0;
    function step() {
      if (done) return;
      if (idx >= pts.length) { finish(); return; }
      var t = pts[idx++], moved = false;
      var go = function () { if (moved || done) return; moved = true; measure(); step(); };
      tv.onseeked = go;
      try { tv.currentTime = t; } catch (e) { go(); }
      setTimeout(go, 420);
    }

    tv.onloadeddata = step;
    tv.onerror = finish;
    setTimeout(finish, 1800);
    tv.src = url; tv.load();
  };
})();
