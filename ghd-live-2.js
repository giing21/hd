(function(){
  "use strict";
  if(!/\/hd-tools/i.test(location.pathname))return;
  var G=window.GiingHD;if(!G||!G.liveAI||!G.dom)return;
  var L=G.liveAI,dom=G.dom;
  function en(){return G.i18n&&G.i18n.isEn();}

  function applyQuick(mode){
    var tx=document.getElementById("ghd_txMethod"),ios=document.getElementById("ghd_ttIos"),vr=document.getElementById("ghd_vramOn");
    if(mode==="fast1080"){
      dom.platformPreset.value="reels_60";dom.resMode.value="1080";dom.fpsMode.value="60";dom.bitrateMode.value="auto";
      if(tx){tx.value="enhanced";tx.dispatchEvent(new Event("change"));}
      L.mem.pref.lastMode="1080p 60FPS Cepat";
    }else if(mode==="ios"){
      dom.platformPreset.value="reels_60";dom.resMode.value="1080";dom.fpsMode.value="60";
      if(tx){tx.value="enhanced";tx.dispatchEvent(new Event("change"));}
      if(ios){ios.checked=true;ios.dispatchEvent(new Event("change"));}
      L.mem.pref.lastMode="TikTok iPhone iOS";
    }else if(mode==="wa"){
      dom.platformPreset.value="wa_hd";dom.platformPreset.dispatchEvent(new Event("change"));
      L.mem.pref.lastMode="WhatsApp Status HD";
    }else if(mode==="master2k"){
      dom.platformPreset.value="custom";dom.resMode.value="1440";dom.fpsMode.value="60";dom.bitrateMode.value="24";
      if(tx){tx.value="native";tx.dispatchEvent(new Event("change"));}
      L.mem.pref.lastMode="Master 2K 60FPS";
    }else if(mode==="turbo"){
      if(vr&&!vr.checked){vr.checked=true;vr.dispatchEvent(new Event("change"));}
      if(L.hw.tier==="C"||L.hw.tier==="B"){dom.resMode.value="1080";dom.fpsMode.value="60";dom.flowMode.value="0";dom.stabMode.value="off";}
      L.mem.pref.lastMode="Boost Tier "+L.hw.tier;
    }
    if(G.updateBps)G.updateBps();L.saveMem();
  }

  function reply(raw){
    var q=(raw||"").toLowerCase().trim(),h=L.hw,v=L.analyzeVideo(),isE=en();
    if(/hapus|reset|clear/.test(q)&&/chat|memori|memory/.test(q)){
      L.mem.chat=[];L.saveMem();
      return isE?"Local chat memory cleared. Ready to assist!":"Memori chat lokal sudah dibersihkan. Siap bantu lagi!";
    }
    if(/tiktok|iphone|ios/.test(q)){
      applyQuick("ios");
      return isE?"Applied TikTok iPhone mode (H.264 High@L4.2, max 1920px, 60FPS, 13M VBR, BT.709).":"Setelan **TikTok iPhone (iOS)** aktif: H.264 High@L4.2, maks 1920px, 60 FPS & 13M VBR BT.709 agar tidak pecah saat upload.";
    }
    if(/whatsapp|\bwa\b|status/.test(q)){
      applyQuick("wa");
      return isE?"Applied WhatsApp Status HD (1080p 30FPS • 6.5M VBR BT.709).":"Preset **WhatsApp Status HD (1080p 30fps • 6.5M)** sudah dipasang. Jernih dan aman dari kompresi burik WA.";
    }
    if(/cepat|fast|ngebut|lama|lambat|slow|lag|panas/.test(q)){
      applyQuick(h.tier==="S"?"fast1080":"turbo");
      var v2=L.analyzeVideo();
      return isE?"Tuned for Tier "+h.tier+" ("+h.gpu+"): Virtual RAM ON, 1080p 60FPS Enhanced."+(v2?" Est: ~"+G.fn.fmtDur(v2.etaSec)+".":""):"Dioptimalkan untuk **Tier "+h.tier+"** ("+h.gpu+"): Virtual RAM aktif, 1080p 60FPS Enhanced agar render jauh lebih cepat."+(v2?" Estimasi: ~"+G.fn.fmtDur(v2.etaSec)+".":"");
    }
    if(/2k|1440|youtube|master/.test(q)){
      applyQuick("master2k");
      return isE?"Switched to 2K Master Native (1440p 60FPS 24M) + Virtual RAM.":"Mode **Master 2K Native (1440p 60FPS 24M)** + Virtual RAM aktif."+(h.tier==="C"?" Catatan: perangkat Tier C butuh waktu render lebih lama.":"");
    }
    if(/spek|device|hp|pc|laptop|gpu|cpu|vram|ram|kuat/.test(q)){
      return isE?"Device: "+h.form+" • Tier "+h.tier+" ("+h.cores+"C"+(h.ram?", "+h.ram+"GB":"")+") • GPU: "+h.gpu+" ("+(h.webgpu?"WebGPU":"WebGL2")+") • Queue: "+h.qMax+" • OPFS Free: "+(h.freeGB||"Auto")+" GB.":"Perangkat: **"+h.form+"** • **Tier "+h.tier+"** ("+h.cores+" Core"+(h.ram?", RAM "+h.ram+"GB":"")+") • GPU: **"+h.gpu+"** ("+(h.webgpu?"WebGPU":"WebGL2")+") • Queue: "+h.qMax+" • Virtual RAM Free: "+(h.freeGB||"Auto")+" GB.";
    }
    if(/analis|video|cek|estimasi|eta|waktu|rekom/.test(q)){
      if(!v)return isE?"Select a video in step 1 first and I will inspect resolution, bitrate, type, and render ETA.":"Pilih video dulu di langkah 1, nanti saya bedah resolusi, bitrate, jenis konten, dan estimasi waktunya.";
      return isE?"Video: "+v.ext+" "+v.w+"x"+v.h+" ("+v.sizeMB+" MB, "+v.mbps+" Mbps) • "+v.ori+" • Output: "+v.outW+"x"+v.outH+" "+v.outFps+"FPS • Est. Tier "+h.tier+": ~"+G.fn.fmtDur(v.etaSec)+".":"Video: **"+v.ext+" "+v.w+"x"+v.h+"** ("+v.sizeMB+" MB • "+v.mbps+" Mbps • "+v.ori+") • Status: **"+v.qual+"** • Sumber: "+v.src+" • Output: **"+v.outW+"x"+v.outH+" "+v.outFps+" FPS** • Estimasi Tier "+h.tier+": **~"+G.fn.fmtDur(v.etaSec)+"**.";
    }
    if(/ingat|riwayat|history|kemarin|tadi/.test(q)){
      var last=L.mem.pref.lastMode||(isE?"none yet":"belum ada");
      return isE?"Stored "+L.mem.chat.length+" local messages. Last mode: "+last+". Learned renders: "+(L.mem.bench.runs||0)+".":"Saya mengingat **"+L.mem.chat.length+" pesan lokal** di perangkat ini. Preferensi terakhir: **"+last+"**. Kalibrasi render tersimpan: **"+(L.mem.bench.runs||0)+"x**.";
    }
    return isE?"Live AI (100% local on /hd-tools). Try: 'check device', 'analyze video', 'fast 1080p', 'tiktok iphone', 'whatsapp hd', '2k master', or 'reset memory'.":"**Live AI** (100% lokal di `/hd-tools`). Ketik: **cek spek hp**, **analisa video**, **render cepat**, **tiktok iphone**, **whatsapp hd**, **mode 2k**, atau **reset memori**.";
  }

  L.applyQuick=applyQuick;L.reply=reply;
})();
      
