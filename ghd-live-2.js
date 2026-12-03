(function(){
  "use strict";
  if(!/\/hd-tools/i.test(location.pathname))return;
  var G=window.GiingHD;if(!G||!G.liveAI||!G.liveAI.matchParallel)return;
  var L=G.liveAI;
  function en(){return G.i18n&&G.i18n.isEn();}

  function parseTeach(raw){
    var s=(raw||"").trim(),m;
    m=s.match(/^(?:tolong\s+|coba\s+)?(?:jawab|balas|katakan|bilang)\s+["']?(.+?)["']?\s+(?:kalau|kalo|kl|jika|bila|saat|pas)\s+(?:(?:saya|aku|gue|gw|orang|pengunjung|visitor|ada\s+yang)\s+)?(?:ucap(?:kan)?|bilang|ketik|tanya|kirim|chat|sebut|ngomong)\s+["']?(.+?)["']?[.!?]*$/i);
    if(m)return{type:"rule",trig:m[2].trim(),ans:m[1].trim()};
    m=s.match(/^(?:kalau|kalo|kl|jika|bila|saat|pas)\s+(?:(?:saya|aku|gue|gw|orang|pengunjung|visitor|ada\s+yang)\s+)?(?:ucap(?:kan)?|bilang|ketik|tanya|kirim|chat|sebut|ngomong)\s+["']?(.+?)["']?[\s,]+(?:maka\s+|kamu\s+|tolong\s+)?(?:jawab(?:nya)?|balas(?:nya)?|katakan|bilang)\s+["']?(.+?)["']?[.!?]*$/i);
    if(m)return{type:"rule",trig:m[1].trim(),ans:m[2].trim()};
    m=s.match(/^(?:please\s+)?(?:reply|answer|say)\s+["']?(.+?)["']?\s+(?:if|when)\s+(?:(?:i|someone|user|visitor)\s+)?(?:say|type|ask|send|write)\s+["']?(.+?)["']?[.!?]*$/i);
    if(m)return{type:"rule",trig:m[2].trim(),ans:m[1].trim()};
    m=s.match(/^(?:if|when)\s+(?:(?:i|someone|user|visitor)\s+)?(?:say|type|ask|send|write)\s+["']?(.+?)["']?[\s,]+(?:then\s+|please\s+)?(?:reply|answer|say)\s+["']?(.+?)["']?[.!?]*$/i);
    if(m)return{type:"rule",trig:m[1].trim(),ans:m[2].trim()};
    m=s.match(/^(?:ajari|ajarin|teach|set|latih|simpan)\s*:?\s*(.+?)\s*(?:=>|=|->)\s*(.+)$/i);
    if(m)return{type:"rule",trig:m[1].trim(),ans:m[2].trim()};
    m=s.match(/^(?:lupa(?:kan)?|hapus\s+aturan|forget)\s+["']?(.+?)["']?[.!?]*$/i);
    if(m)return{type:"forget",trig:m[1].trim()};
    m=s.match(/^(?:ingat(?:\s+ya|\s+baik\s+baik)?|catat|remember(?:\s+that)?)\s*[:,]?\s+(.{6,})$/i);
    if(m&&!/\b(apa\s+yang|riwayat|history|memori|memory)\b/i.test(s))return{type:"fact",text:m[1].trim()};
    return null;
  }

  function isDeviceQ(q){return /(cek|check|info|lihat|detect|deteksi).{0,14}(spek|device|hp|pc|laptop|gpu|cpu|ram|vram|perangkat)|\b(spek|spec|specs|tier|webgpu|vram|cpu|gpu)\b/i.test(q);}
  function isVideoQ(q){return /(analis|analyze|bedah|cek|check|estimasi|eta|berapa lama|perkiraan).{0,16}(video|file|klip|clip|render|waktu|durasi)|\b(estimasi|eta|resolusi|bitrate)\b/i.test(q);}
  function isMemoryQ(q){return /(apa yang|what do you).{0,16}(ingat|remember|simpan)|\b(riwayat|history|memori|memory|database|terserap|aturan|rules)\b/i.test(q);}

  function buildAnswer(raw,mRes){
    var q=(mRes&&mRes.norm)||(raw||"").toLowerCase().trim(),h=L.hw,v=L.analyzeVideo(),isE=en();
    var name=L.mem.userName||(isE?"friend":"Kak");

    if(/hapus|reset|clear/.test(q)&&/chat|memori|memory|database|db/.test(q)){
      L.clearMem();
      return{topic:"reset",text:isE?"All local chat, custom rules & absorbed database memory has been cleared. How can I assist you today?":"Baik Kak, seluruh memori chat, aturan ajaran & data terserap di perangkat ini sudah dibersihkan. Ada yang bisa saya bantu hari ini? 😊"};
    }

    var tc=parseTeach(raw);
    if(tc){
      if(tc.type==="rule"&&L.learnRule(tc.trig,tc.ans)){
        return{topic:"teach",text:isE
          ?"Got it, "+name+"! Saved to my local database ✅ From now on, whenever you say **\""+tc.trig+"\"**, I will reply **\""+tc.ans+"\"**."
          :"Siap "+name+"! Sudah saya simpan ke database lokal ✅ Mulai sekarang, setiap Anda ucap **\""+tc.trig+"\"**, saya akan langsung balas **\""+tc.ans+"\"**. Silakan dicoba ya!"};
      }
      if(tc.type==="forget"){
        var del=L.forgetRule(tc.trig);
        return{topic:"teach",text:del?(isE?"Removed custom rule for **\""+tc.trig+"\"**.":"Aturan untuk **\""+tc.trig+"\"** sudah saya hapus ya "+name+" 😊"):(isE?"No saved rule found for **\""+tc.trig+"\"**.":"Belum ada aturan tersimpan untuk **\""+tc.trig+"\"**.")};
      }
      if(tc.type==="fact"&&L.learnFact(tc.text)){
        return{topic:"teach",text:isE?"Noted & saved locally, "+name+" ✅ I'll remember: *\""+tc.text+"\"*.":"Baik "+name+", sudah saya catat ke memori lokal ✅ *\""+tc.text+"\"*."};
      }
    }

    var cRule=L.findRule?L.findRule(raw):null;
    if(cRule)return{topic:"custom_rule",text:cRule.a.replace(/\{name\}/g,name)};

    var mt=mRes&&mRes.match,sc=(mRes&&mRes.score)||0;
    var wantDev=isDeviceQ(q),wantVid=isVideoQ(q),wantMem=isMemoryQ(q);

    if(mt&&sc>=7&&!wantDev&&!wantVid&&!wantMem){
      var applied=mt.act&&L.applyQuick?L.applyQuick(mt.act):true;
      var vNow=L.analyzeVideo();
      var etaNote=vNow?(isE?"New estimate: **~"+G.fn.fmtDur(vNow.etaSec)+"**. ":"Estimasi baru video Anda: **~"+G.fn.fmtDur(vNow.etaSec)+"**. "):"";
      var tierNote=(h.tier==="S"||h.tier==="A")?(isE?"Tier "+h.tier+" handles this well":"Tier "+h.tier+" cukup kuat untuk mode ini"):(isE?"Tier "+h.tier+" may take longer":"Tier "+h.tier+" butuh waktu sedikit lebih sabar");
      var outTxt=(isE?mt.enT:mt.idT).replace(/\{name\}/g,name).replace(/\{tier\}/g,h.tier).replace(/\{etaNote\}/g,etaNote).replace(/\{tierNote\}/g,tierNote);
      if(mt.act&&!applied)outTxt+=(isE?"\n\n*(Render is currently running, so settings were kept locked to protect your active render.)*":"\n\n*(Karena render sedang berlangsung, setelan saya kunci dulu agar proses aktif tetap aman. Silakan pakai setelah render selesai ya!)*");
      return{topic:mt.id,text:outTxt};
    }

    if(wantDev){
      return{topic:"device",text:isE
        ?"Live hardware check, "+name+":\n• Device: **"+h.form+" (Tier "+h.tier+")**\n• CPU & RAM: **"+h.cores+" Cores"+(h.ram?", "+h.ram+"GB RAM":"")+"**\n• GPU: **"+h.gpu+" ("+(h.webgpu?"WebGPU":"WebGL2")+")**\n• Queue: **"+h.qMax+"** • OPFS VRAM Free: **"+(h.freeGB||"Auto")+" GB**\n"+(h.tier==="S"||h.tier==="A"?"Strong enough for 1080p–2K 60FPS!":"Best sweet spot: 1080p 60FPS + Virtual RAM ON.")
        :"Baik "+name+", ini hasil pemeriksaan perangkat Anda secara real-time:\n• Perangkat: **"+h.form+" (Kelas Tier "+h.tier+")**\n• CPU & RAM: **"+h.cores+" Core"+(h.ram?", RAM "+h.ram+"GB":"")+"**\n• Grafis: **"+h.gpu+" ("+(h.webgpu?"WebGPU Aktif":"WebGL2")+")**\n• Antrean Optimal: **"+h.qMax+"** • Virtual RAM Bebas: **"+(h.freeGB||"Auto")+" GB**\n"+(h.tier==="S"||h.tier==="A"?"Perangkat Anda sangat mumpuni untuk 1080p hingga 2K 60 FPS!":"Sweet spot tercepat perangkat Anda: **1080p 60 FPS** + Virtual RAM aktif.")};
    }

    if(wantVid){
      if(!v)return{topic:"video",text:isE?"Please select a video in Step 1 first, "+name+", so I can inspect resolution, bitrate, visual brightness/detail, and render ETA.":"Siap bantu bedah videonya, "+name+" 😊 Silakan pilih 1 video dulu di **Langkah 1**, nanti saya langsung membaca resolusi, bitrate, hasil Vision (cahaya/detail), serta estimasi waktu rendernya."};
      var vInfo=v.vis?(isE?"\n• Vision Scan: Light "+v.vis.luma+"% • Detail "+v.vis.edge+"% • Motion "+v.vis.mot+"%":"\n• Hasil Vision: Cahaya "+v.vis.luma+"% • Detail "+v.vis.edge+"% • Gerakan "+v.vis.mot+"%"):"";
      var prevV=(L.mem.visions&&L.mem.visions.length>1)?L.mem.visions[L.mem.visions.length-2]:null;
      var cmp=prevV?(isE?"\n• Previous clip memory: "+prevV.res+" ("+prevV.mbps+" Mbps)":"\n• Perbandingan klip sebelumnya: "+prevV.res+" ("+prevV.mbps+" Mbps)"):"";
      return{topic:"video",text:isE
        ?"Video analysis ready, "+name+":\n• File: **"+v.ext+" "+v.w+"x"+v.h+"** ("+v.sizeMB+" MB • "+v.mbps+" Mbps)\n• Type: **"+v.ori+"** • Source: **"+v.src+"**"+vInfo+cmp+"\n• Output: **"+v.outW+"x"+v.outH+" "+v.outFps+" FPS** • Est. (Tier "+h.tier+"): **~"+G.fn.fmtDur(v.etaSec)+"**."
        :"Berikut hasil analisa detail video Anda, "+name+":\n• File: **"+v.ext+" "+v.w+"x"+v.h+"** ("+v.sizeMB+" MB • "+v.mbps+" Mbps)\n• Jenis: **"+v.ori+"** • Status: **"+v.qual+"** • Sumber: **"+v.src+"**"+vInfo+cmp+"\n• Target Output: **"+v.outW+"x"+v.outH+" "+v.outFps+" FPS** • Estimasi Tier "+h.tier+": **~"+G.fn.fmtDur(v.etaSec)+"**. Mau saya optimalkan untuk TikTok, WA, atau 2K?"};
    }

    if(wantMem){
      var vc=Object.keys(L.mem.vocab||{}).length,visL=L.mem.visions||[],rL=L.mem.rules||[],fL=L.mem.facts||[],last=L.mem.pref.lastMode||(isE?"none yet":"belum ada");
      var rSample=rL.length?" ("+rL.slice(-3).map(function(x){return x.raw+"→"+x.a;}).join(", ")+")":"";
      var fSample=fL.length?"\n• Catatan khusus: *\""+fL[fL.length-1].t+"\"*":"";
      return{topic:"memory",text:isE
        ?"Stored locally on this device, "+name+":\n• Chat: **"+L.mem.chat.length+" msgs** • Vocabulary: **"+vc+" terms**\n• Taught rules: **"+rL.length+"**"+rSample+"\n• Vision clips: **"+visL.length+"** • Last mode: **"+last+"**"+(fL.length?"\n• Saved note: *\""+fL[fL.length-1].t+"\"*":"")
        :"Data lokal yang saya simpan di perangkat Anda, "+name+" 😊\n• Riwayat chat: **"+L.mem.chat.length+" pesan** • Kosa kata: **"+vc+" kata**\n• Aturan diajarkan: **"+rL.length+"**"+rSample+"\n• Profil Vision: **"+visL.length+" klip** • Favorit: **"+last+"**"+fSample};
    }

    if(mt){
      var ok=mt.act&&L.applyQuick?L.applyQuick(mt.act):true;
      var v2=L.analyzeVideo(),eN=v2?(isE?"New estimate: **~"+G.fn.fmtDur(v2.etaSec)+"**. ":"Estimasi baru video Anda: **~"+G.fn.fmtDur(v2.etaSec)+"**. "):"";
      var tN=(h.tier==="S"||h.tier==="A")?(isE?"Tier "+h.tier+" handles this well":"Tier "+h.tier+" cukup kuat untuk mode ini"):(isE?"Tier "+h.tier+" may take longer":"Tier "+h.tier+" butuh waktu sedikit lebih sabar");
      var txt=(isE?mt.enT:mt.idT).replace(/\{name\}/g,name).replace(/\{tier\}/g,h.tier).replace(/\{etaNote\}/g,eN).replace(/\{tierNote\}/g,tN);
      if(mt.act&&!ok)txt+=(isE?"\n\n*(Render is active; settings locked until finished.)*":"\n\n*(Render sedang berjalan; setelan dikunci dulu sampai selesai ya.)*");
      return{topic:mt.id,text:txt};
    }

    return{topic:"absorbed",text:isE
      ?"Thank you for asking, "+name+" 😊 I've absorbed this into my local database. You can ask about **TikTok/WA/2K/60FPS settings**, **device/video check**, or even teach me custom replies (example: *\"Reply Yo when I say sup\"*)."
      :"Terima kasih pertanyaannya, "+name+" 😊 Sudah saya serap ke database lokal. Anda bisa tanya soal **setelan TikTok/WA/2K/60FPS**, **analisa video & spek HP**, atau bahkan mengajari saya balasan khusus (contoh: *\"Jawab Hi kalau saya ucap hallo\"*). Saya siap bantu dengan sabar!"};
  }

  function calcDelay(q){
    var base=2100+Math.min(2100,(q||"").length*32),jit=Math.floor(Math.random()*800);
    return Math.max(2000,Math.min(5000,base+jit));
  }

  L.askAsync=async function(raw,onStage){
    var myEp=L.epoch||1,dMs=calcDelay(raw),t1=Math.round(dMs*0.52),t2=dMs-t1;
    if(onStage)onStage("research");
    var pMatch=L.matchParallel(raw);
    await new Promise(function(r){setTimeout(r,t1);});
    if((L.epoch||1)!==myEp)return null;
    if(onStage)onStage("typing");
    var mRes=await pMatch;
    if((L.epoch||1)!==myEp)return null;
    var ans=buildAnswer(raw,mRes);
    if(ans.topic!=="reset")L.absorbVisitor(raw,ans.topic);
    await new Promise(function(r){setTimeout(r,t2);});
    if((L.epoch||1)!==myEp)return null;
    return ans;
  };
})();
