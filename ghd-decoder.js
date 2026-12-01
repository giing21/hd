(function () {
  "use strict";
  var G = window.GiingHD;
  if (!G) return;

  function getDesc(mp4, trId) {
    try {
      var tr = mp4.getTrackById(trId), en = tr.mdia.minf.stbl.stsd.entries[0];
      var bx = en.avcC || en.hvcC || en.vpcC || en.av1C;
      var DS = window.DataStream || (window.MP4Box && window.MP4Box.DataStream);
      if (!bx || !DS) return null;
      var ds = new DS(undefined, 0, DS.BIG_ENDIAN);
      bx.write(ds);
      return new Uint8Array(ds.buffer, 8);
    } catch (e) { return null; }
  }

  function isRotated(mp4, tr, meta) {
    try {
      var tk = mp4.getTrackById(tr.id), m = tk && tk.tkhd && tk.tkhd.matrix;
      if (m && (m[1] !== 0 || m[3] !== 0 || m[0] < 0 || m[4] < 0)) return true;
      var vw = (tr.video && tr.video.width) || 0, vh = (tr.video && tr.video.height) || 0;
      if (vw && vh && (Math.abs(vw - meta.w) > 4 || Math.abs(vh - meta.h) > 4)) return true;
    } catch (e) { }
    return false;
  }

  function detectHdrTrack(mp4, tr) {
    try {
      var c = (tr.codec || "").toLowerCase();
      if (/^hvc1\.2\.|^hev1\.2\.|^vp09\.02|^av01\.0\.\d+m\.10/.test(c)) return true;
      var en = mp4.getTrackById(tr.id).mdia.minf.stbl.stsd.entries[0], colr = en && en.colr;
      if (colr && (colr.transfer_characteristics === 16 || colr.transfer_characteristics === 18)) return true;
    } catch (e) { }
    return false;
  }

  G.decodeOffline = async function (file, meta, job, qMax, onFrame, onHdr) {
    if (typeof MP4Box === "undefined" || typeof VideoDecoder === "undefined" || typeof EncodedVideoChunk === "undefined") return false;
    if (!/mp4|quicktime|m4v/i.test(file.type + file.name)) return false;

    var mp4 = MP4Box.createFile(), track = null, desc = null, ready = false;
    var chunkQ = [], decErr = null, decoded = 0, hdrSent = false, baseUs = null;

    mp4.onReady = function (info) {
      if (!info || !info.videoTracks || !info.videoTracks.length) return;
      var tr = info.videoTracks[0];
      if (isRotated(mp4, tr, meta)) return;
      desc = getDesc(mp4, tr.id);
      if (!desc) return;
      if (detectHdrTrack(mp4, tr) && onHdr && !hdrSent) { hdrSent = true; onHdr(); }
      track = tr; ready = true;
    };

    mp4.onSamples = function (id, u, samples) {
      for (var i = 0; i < samples.length; i++) {
        var s = samples[i];
        var rawUs = Math.round((s.cts / (s.timescale || 90000)) * 1e6);
        if (baseUs === null) baseUs = rawUs;
        chunkQ.push(new EncodedVideoChunk({
          type: s.is_sync ? "key" : "delta",
          timestamp: Math.max(0, rawUs - baseUs),
          duration: Math.max(1, Math.round((s.duration / (s.timescale || 90000)) * 1e6)),
          data: s.data
        }));
      }
      if (samples.length) { try { mp4.releaseUsedSamples(id, samples[samples.length - 1].number); } catch (e) { } }
    };

    var SL = 4 * 1024 * 1024, off = 0, jumps = 0, firstEnd = 0;
    try {
      while (!ready && off < file.size && jumps < 6 && job.active) {
        var end = Math.min(off + (jumps === 0 ? 1048576 : SL), file.size);
        if (jumps === 0) firstEnd = end;
        var ab = await file.slice(off, end).arrayBuffer();
        ab.fileStart = off; var nxt = mp4.appendBuffer(ab); ab = null; jumps++;
        if (ready) break;
        if (typeof nxt === "number" && nxt > off && nxt < file.size) off = nxt;
        else if (jumps === 1 && file.size > SL) off = Math.max(end, file.size - SL);
        else off = end;
      }
    } catch (e) { return false; }

    if (!ready || !track || !job.active) return false;

    var cfg = { codec: track.codec, codedWidth: track.video.width, codedHeight: track.video.height, description: desc, hardwareAcceleration: "prefer-hardware" };
    var sup = null;
    try { sup = await VideoDecoder.isConfigSupported(cfg); } catch (e) { }
    if (!sup || !sup.supported) { cfg.hardwareAcceleration = "no-preference"; try { sup = await VideoDecoder.isConfigSupported(cfg); } catch (e) { } }
    if (!sup || !sup.supported) return false;

    var vDec = new VideoDecoder({
      output: function (vf) {
        try {
          if (!hdrSent && onHdr && vf.colorSpace && (vf.colorSpace.transfer === "pq" || vf.colorSpace.transfer === "hlg")) { hdrSent = true; onHdr(); }
          if (job.active && !decErr && !job.abortOffline) { decoded++; onFrame(vf, Math.max(0, vf.timestamp / 1e6)); }
        } finally { vf.close(); }
      },
      error: function (e) { decErr = e; }
    });
    job.vDec = vDec; vDec.configure(sup.config || cfg);
    mp4.setExtractionOptions(track.id, null, { nbSamples: 36 });
    mp4.start();

    var feedOff = firstEnd;
    if (jumps > 1) { var sk = mp4.seek(0, true); feedOff = (sk && typeof sk.offset === "number") ? sk.offset : 0; }

    async function drain() {
      var n = 0;
      while (chunkQ.length && job.active && !decErr && !job.abortOffline) {
        var waitMs = 0;
        while (job.active && !decErr && !job.abortOffline && (vDec.decodeQueueSize > 5 || (job.vEnc && job.vEnc.encodeQueueSize >= qMax)) && waitMs < 400) {
          await new Promise(function (r) { setTimeout(r, 10); }); waitMs += 10;
        }
        if (!job.active || decErr || job.abortOffline) break;
        vDec.decode(chunkQ.shift());
        var yP = G.boost ? G.boost.yieldBudget() : null;
        if (yP) await yP;
        else if (++n % 8 === 0) await new Promise(function (r) { setTimeout(r, 4); });
      }
    }

    try {
      await drain();
      for (var p = feedOff; p < file.size && job.active && !decErr && !job.abortOffline; p += SL) {
        var slAb = await file.slice(p, Math.min(p + SL, file.size)).arrayBuffer();
        slAb.fileStart = p; mp4.appendBuffer(slAb); slAb = null;
        await drain();
      }
      if (job.active && !decErr && !job.abortOffline) { mp4.flush(); await drain(); await vDec.flush(); }
    } catch (e) { decErr = e; }

    try { if (vDec.state !== "closed") vDec.close(); } catch (e) { }
    job.vDec = null; chunkQ.length = 0;
    if (job.abortOffline || (decErr && decoded === 0)) return false;
    if (decErr) throw decErr;
    return decoded > 0;
  };
})();
            
