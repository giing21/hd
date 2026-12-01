(function () {
  "use strict";
  var G = window.GiingHD;
  if (!G || !G.engTools) return;

  function makeAsc(sr, ch) {
    var r = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000, 7350];
    var idx = r.indexOf(sr); if (idx < 0) idx = 3;
    return new Uint8Array([(2 << 3) | (idx >> 1), ((idx & 1) << 7) | ((ch || 2) << 3)]);
  }

  async function passThroughMp4(file, dur, job) {
    if (typeof MP4Box === "undefined" || !/mp4|quicktime|m4v/i.test(file.type + file.name)) return null;
    try {
      var mp4 = MP4Box.createFile(), rawList = [], cfg = null;
      var maxUs = dur > 0 ? Math.round((dur + 0.15) * 1e6) : 0;

      mp4.onReady = function (info) {
        var tr = null;
        for (var i = 0; i < info.audioTracks.length; i++) {
          if (/mp4a/i.test(info.audioTracks[i].codec || "")) { tr = info.audioTracks[i]; break; }
        }
        if (!tr) return;
        var sr = (tr.audio && tr.audio.sample_rate) || 48000;
        var ch = Math.min(2, (tr.audio && tr.audio.channel_count) || 2);
        var desc = null;
        try {
          var trak = mp4.getTrackById(tr.id);
          var esds = trak.mdia.minf.stbl.stsd.entries[0].esds;
          if (esds && esds.esd && esds.esd.descs[0] && esds.esd.descs[0].descs[0]) desc = esds.esd.descs[0].descs[0].data;
        } catch (e) { }
        cfg = { codec: "mp4a.40.2", numberOfChannels: ch, sampleRate: sr, description: desc || makeAsc(sr, ch), label: "AAC" };
        mp4.setExtractionOptions(tr.id, null, { nbSamples: 500 });
        mp4.start();
      };

      mp4.onSamples = function (id, u, samples) {
        for (var i = 0; i < samples.length; i++) {
          var s = samples[i], ts = Math.round((s.cts / (s.timescale || 48000)) * 1e6);
          rawList.push({ d: new Uint8Array(s.data), ts: ts, dur: Math.max(1, Math.round((s.duration / (s.timescale || 48000)) * 1e6)) });
        }
        if (samples.length) { try { mp4.releaseUsedSamples(id, samples[samples.length - 1].number); } catch (e) { } }
      };

      var SL = 4 * 1024 * 1024;
      for (var off = 0; off < file.size; off += SL) {
        if (!job.active) return null;
        var ab = await file.slice(off, Math.min(off + SL, file.size)).arrayBuffer();
        ab.fileStart = off; mp4.appendBuffer(ab); ab = null;
      }
      mp4.flush();

      if (cfg && rawList.length > 0) {
        rawList.sort(function (a, b) { return a.ts - b.ts; });
        var t0 = rawList[0].ts, lastT = -1, pkts = [];
        for (var j = 0; j < rawList.length; j++) {
          var it = rawList[j], rel = Math.max(0, it.ts - t0);
          if (maxUs && rel > maxUs) continue;
          if (rel <= lastT) rel = lastT + 1;
          lastT = rel;
          pkts.push({ d: it.d, t: rel, dur: it.dur });
        }
        rawList.length = 0;
        if (pkts.length > 0) return { raw: true, packets: pkts, cfg: cfg, skipped: false };
      }
    } catch (e) { }
    return null;
  }

  async function pickAac(mode, ch, sr) {
    if (mode === "mute" || typeof AudioEncoder === "undefined") return null;
    var req = mode === "aac_320" ? 32e4 : (mode === "aac_256" ? 256e3 : (mode === "aac_128" ? 128e3 : 192e3));
    var rs = [req, 192e3, 128e3];
    for (var i = 0; i < rs.length; i++) {
      var cfg = { codec: "mp4a.40.2", numberOfChannels: ch, sampleRate: sr, bitrate: rs[i] };
      try { var r = await AudioEncoder.isConfigSupported(cfg); if (r && r.supported) return r.config || cfg; } catch (e) { }
    }
    return null;
  }

  G.engTools.encodeAudio = async function (file, dur, mode, job) {
    var out = { raw: false, packets: [], cfg: null, skipped: false };
    if (mode === "mute") return out;

    var pt = await passThroughMp4(file, dur, job);
    if (pt) return pt;

    if (typeof AudioEncoder === "undefined" || file.size > 48 * 1048576) { out.skipped = true; return out; }
    var ac = null;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      ac = new AC({ sampleRate: 48000 });
      var ab = await file.arrayBuffer();
      var buf = await ac.decodeAudioData(ab);
      ab = null; await ac.close(); ac = null;
      if (buf && buf.length > 0 && job.active) {
        var ch = Math.min(2, buf.numberOfChannels), cfg = await pickAac(mode, ch, buf.sampleRate);
        if (cfg) {
          out.cfg = Object.assign({ label: "AAC-LC" }, cfg);
          var enc = new AudioEncoder({ output: function (c, m) { if (job.active) out.packets.push({ c: c, m: m }); }, error: function () { } });
          job.aEnc = enc; enc.configure(cfg);
          var sr = cfg.sampleRate, maxS = dur > 0 ? Math.min(buf.length, Math.ceil((dur + 0.05) * sr)) : buf.length;
          for (var off = 0; off < maxS; off += 4096) {
            if (!job.active) return out;
            var len = Math.min(4096, maxS - off), pl = new Float32Array(len * ch);
            for (var ci = 0; ci < ch; ci++) pl.set(buf.getChannelData(ci).subarray(off, off + len), ci * len);
            var ad = new AudioData({ format: "f32-planar", sampleRate: sr, numberOfChannels: ch, numberOfFrames: len, timestamp: Math.round((off / sr) * 1e6), data: pl });
            try { enc.encode(ad); } finally { ad.close(); }
            if (enc.encodeQueueSize > 16) await enc.flush();
          }
          await enc.flush(); enc.close(); job.aEnc = null;
        }
      }
      buf = null; await new Promise(function (r) { setTimeout(r, 150); });
    } catch (e) {
      if (ac) { try { await ac.close(); } catch (x) { } }
      out.packets.length = 0; out.cfg = null; out.skipped = true;
    }
    return out;
  };
})();
        
