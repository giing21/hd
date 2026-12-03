(function(){
  "use strict";
  if(!/\/hd-tools/i.test(location.pathname))return;
  var G=window.GiingHD;if(!G||!G.liveAI||!G.liveAI.matchParallel)return;
  var L=G.liveAI;
  // GANTI URL DI BAWAH dengan URL Vercel milikmu (contoh: "https://hd-ai-proxy.vercel.app/api/chat")
  var HYBRID_PROXY_URL="https://hd-ai-proxy.vercel.app/api/chat";
  function en(){return G.i18n&&G.i18n.isEn();}

  function isDeviceQ(q){return /(cek|check|info|lihat|detect|deteksi).{0,14}(spek|device|hp|pc|laptop|gpu|cpu|ram|vram|perangkat)|\b(spek|spec|specs|tier|webgpu|vram|cpu|gpu)\b/i.test(q);}
  function isVideoQ(q){return /(analis|analyze|bedah|cek|check|estimasi|eta|berapa lama|perkiraan).{0,16}(video|file|klip|clip|render|waktu|durasi)|\b(estimasi|eta|resolusi|bitrate)\b/i.test(q);}
  function isMemoryQ(q){return /(apa yang|what do you).{0,16}(ingat|remember|simpan)|\b(riwayat|history|memori|memory|database|terserap|aturan|rules)\b/i.test(q);}

  function buildSysPrompt(isE){
    var h=L.hw,v=L.analyzeVideo(),tc=L.getTimeCtx(isE);
    var vTxt=v?("Active video: "+v.ext+" "+v.w+"x"+v.h+" "+v.sizeMB+"MB "+v.mbps+"Mbps ("+v.ori+")."):"No video selected yet.";
    return "You are the polite, concise Customer Service AI for AI HD Video Studio (giing.mobie.in/hd-tools). " +
      "Reply in "+(isE?"English":"Indonesian (ramah, sopan, panggil Kak)")+", max 3 short sentences, no hallucinated features. " +
      "Facts: 100% free local browser GPU rendering (WebGPU/WebGL2 + WebCodecs + OPFS Virtual RAM), no server upload, no watermark, max 150MB, max 3 min, 8 renders/day. " +
      "Enhanced Method locks 60FPS BT.709 FastStart (best for TikTok/FB/IG/WA because social media caps at 60FPS); Full Master/Native keeps up to 2K 1440p and 90FPS. " +
      "Current time: "+tc.timeStr+". User device: "+h.form+" Tier "+h.tier+" ("+h.cores+"C, "+h.gpu+"). "+vTxt;
  }

  async function fetchWithTimeout(url,opt,ms){
    var ac=typeof AbortController!=="undefined"?new AbortController():null;
    var tm=setTimeout(function(){if(ac)ac.abort();},ms);
    try{
      var r=await fetch(url,Object.assign({},opt,ac?{signal:ac.signal}:{}));
      clearTimeout(tm);return r;
    }catch(e){clearTimeout(tm);return null;}
  }

  async function askHybridCloud(raw,isE){
    if(!navigator.onLine)return null;
    var sys=buildSysPrompt(isE),hist=(L.mem.chat||[]).slice(-4).map(function(m){return (m.r==="me"?"User: ":"CS: ")+String(m.t||"").slice(0,140);}).join("\n");
    var userMsg=(hist?"Recent chat:\n"+hist+"\n\n":"")+"User question: "+raw;

    if(HYBRID_PROXY_URL&&HYBRID_PROXY_URL.indexOf("DOMAIN-VERCEL-KAMU")===-1){
      var rP=await fetchWithTimeout(HYBRID_PROXY_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({system:sys,prompt:userMsg})},4500);
      if(rP&&rP.ok){try{var jP=await rP.json();if(jP&&jP.ok&&jP.reply&&jP.reply.length>4)return{text:jP.reply.trim(),src:jP.provider||"Hybrid Proxy"};}catch(e){}}
    }

    var gKey="";
    try{var ki=document.getElementById("ghd_apiKey"),ko=document.getElementById("ghd_apiOn");if(ko&&ko.checked&&ki&&ki.value.trim().indexOf("AIza")===0)gKey=ki.value.trim();}catch(e){}
    if(gKey){
      var rG=await fetchWithTimeout("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key="+encodeURIComponent(gKey),{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({systemInstruction:{parts:[{text:sys}]},contents:[{role:"user",parts:[{text:userMsg}]}],generationConfig:{maxOutputTokens:200,temperature:0.45}})
      },4200);
      if(rG&&rG.ok){
        try{
          var jG=await rG.json(),tG=jG&&jG.candidates&&jG.candidates[0]&&jG.candidates[0].content&&jG.candidates[0].content.parts&&jG.candidates[0].content.parts[0]&&jG.candidates[0].content.parts[0].text;
          if(tG&&tG.trim().length>4)return{text:tG.trim(),src:"Gemini Hybrid"};
        }catch(e){}
      }
    }

    var rPol=await fetchWithTimeout("https://text.pollinations.ai/openai",{
      method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({model:"openai",messages:[{role:"system",content:sys},{role:"user",content:userMsg}]})
    },4200);
    if(rPol&&rPol.ok){
      try{
        var jPol=await rPol.json(),tPol=jPol&&jPol.choices&&jPol.choices[0]&&jPol.choices[0].message&&jPol.choices[0].message.content;
        if(tPol&&tPol.trim().length>4&&!/^\s*</.test(tPol))return{text:tPol.trim().slice(0,480),src:"Free Hybrid AI"};
      }catch(e){}
    }
    return null;
  }

  function buildLocalAnswer(raw,mRes){
    var q=(mRes&&mRes.norm)||(raw||"").toLowerCase().trim(),h=L.hw,v=L.analyzeVideo(),isE=en();
    var name=L.mem.userName||(isE?"friend":"Kak"),tc=L.getTimeCtx(isE),ln=L.lockNote||function(){return "";};

    if(/hapus|reset|clear/.test(q)&&/chat|memori|memory|database|db/.test(q)){
      L.clearMem();
      return{topic:"reset",conf:10,text:isE?"All local chat, custom rules & absorbed database memory has been cleared. "+tc.greet+"! How can I assist you?":"Baik Kak, seluruh memori chat, aturan ajaran & data terserap sudah dibersihkan. "+tc.greet+"! Ada yang bisa saya bantu? 😊"};
    }

    var tCmd=L.parseTeach?L.parseTeach(raw):null;
    if(tCmd){
      if(tCmd.type==="rule"&&L.learnRule(tCmd.trig,tCmd.ans))return{topic:"teach",conf:10,text:isE?"Got it, "+name+"! Saved locally ✅ Whenever you say **\""+tCmd.trig+"\"**, I will reply **\""+tCmd.ans+"\"**.":"Siap "+name+"! Sudah saya simpan ke database lokal ✅ Mulai sekarang, setiap Anda ucap **\""+tCmd.trig+"\"**, saya langsung balas **\""+tCmd.ans+"\"**. Silakan dicoba ya!"};
      if(tCmd.type==="forget"){var del=L.forgetRule(tCmd.trig);return{topic:"teach",conf:10,text:del?(isE?"Removed custom rule for **\""+tCmd.trig+"\"**.":"Aturan untuk **\""+tCmd.trig+"\"** sudah saya hapus ya "+name+" 😊"):(isE?"No saved rule found for **\""+tCmd.trig+"\"**.":"Belum ada aturan tersimpan untuk **\""+tCmd.trig+"\"**.")};}
      if(tCmd.type==="fact"&&L.learnFact(tCmd.text))return{topic:"teach",conf:10,text:isE?"Noted locally, "+name+" ✅ *\""+tCmd.text+"\"*.":"Baik "+name+", sudah saya catat ke memori lokal ✅ *\""+tCmd.text+"\"*."};
    }

    var cRule=L.findRule?L.findRule(raw):null;
    if(cRule)return{topic:"custom_rule",conf:10,text:cRule.a.replace(/\{name\}/g,name)};

    var rCtx=L.reasonContext?L.reasonContext(q,h,v,name,isE):null;
    if(rCtx){rCtx.conf=10;return rCtx;}

    var mt=mRes&&mRes.match,sc=(mRes&&mRes.score)||0;
    var wantDev=isDeviceQ(q),wantVid=isVideoQ(q),wantMem=isMemoryQ(q);

    if(mt&&mt.id==="greet"&&!wantDev&&!wantVid&&!wantMem){
      return{topic:"greet",conf:9,text:isE
        ?tc.greet+", "+name+"! ("+tc.timeStr+") 😊 Welcome to **AI HD Video Studio** on **"+h.form+" (Tier "+h.tier+")**. What video would you like to enhance today?"
        :tc.greet+", "+name+"! ("+tc.timeStr+") 😊 Selamat datang di **AI HD Video Studio** di **"+h.form+" (Tier "+h.tier+")**. Ada video yang ingin dijernihkan untuk TikTok, FB, WA, Reels, atau 2K?"};
    }

    if(mt&&sc>=7&&!wantDev&&!wantVid&&!wantMem){
      var applied=mt.act&&L.applyQuick?L.applyQuick(mt.act):true;
      var vNow=L.analyzeVideo();
      var etaNote=vNow?(isE?"New estimate: **~"+G.fn.fmtDur(vNow.etaSec)+"**. ":"Estimasi baru video Anda: **~"+G.fn.fmtDur(vNow.etaSec)+"**. "):"";
      var tierNote=(h.tier==="S"||h.tier==="A")?(isE?"Tier "+h.tier+" handles this well":"Tier "+h.tier+" cukup kuat untuk mode ini"):(isE?"Tier "+h.tier+" may take longer":"Tier "+h.tier+" butuh waktu sedikit lebih sabar");
      var outTxt=(isE?mt.enT:mt.idT).replace(/\{name\}/g,name).replace(/\{tier\}/g,h.tier).replace(/\{etaNote\}/g,etaNote).replace(/\{tierNote\}/g,tierNote);
      if(mt.id===L.mem.lastTopic)outTxt=(isE?"Still on the same topic, "+name+" — settings are already active! ":"Masih di topik yang sama ya "+name+" — setelannya sudah aktif di halaman! ")+outTxt;
      return{topic:mt.id,conf:8,text:outTxt+ln(isE,applied)};
    }

    if(wantDev){
      return{topic:"device",conf:9,text:isE
        ?"Live hardware check, "+name+":\n• Device: **"+h.form+" (Tier "+h.tier+")**\n• CPU & RAM: **"+h.cores+" Cores"+(h.ram?", "+h.ram+"GB RAM":"")+"**\n• GPU: **"+h.gpu+" ("+(h.webgpu?"WebGPU":"WebGL2")+")**\n• Queue: **"+h.qMax+"** • OPFS VRAM Free: **"+(h.freeGB||"Auto")+" GB**\n"+(h.tier==="S"||h.tier==="A"?"Strong enough for 1080p–2K 60FPS!":"Best sweet spot: 1080p 60FPS + Virtual RAM ON.")
        :"Baik "+name+", ini hasil pemeriksaan perangkat Anda secara real-time:\n• Perangkat: **"+h.form+" (Kelas Tier "+h.tier+")**\n• CPU & RAM: **"+h.cores+" Core"+(h.ram?", RAM "+h.ram+"GB":"")+"**\n• Grafis: **"+h.gpu+" ("+(h.webgpu?"WebGPU Aktif":"WebGL2")+")**\n• Antrean Optimal: **"+h.qMax+"** • Virtual RAM Bebas: **"+(h.freeGB||"Auto")+" GB**\n"+(h.tier==="S"||h.tier==="A"?"Perangkat Anda sangat mumpuni untuk 1080p hingga 2K 60 FPS!":"Sweet spot tercepat perangkat Anda: **1080p 60 FPS** + Virtual RAM aktif.")};
    }

    if(wantVid){
      if(!v)return{topic:"video",conf:9,text:isE?"Please select a video in Step 1 first, "+name+", so I can inspect resolution, bitrate, visual brightness/detail, and render ETA.":"Siap bantu bedah videonya, "+name+" 😊 Silakan pilih 1 video dulu di **Langkah 1**, nanti saya langsung membaca resolusi, bitrate, hasil Vision (cahaya/detail), serta estimasi waktu rendernya."};
      var vInfo=v.vis?(isE?"\n• Vision Scan: Light "+v.vis.luma+"% • Detail "+v.vis.edge+"% • Motion "+v.vis.mot+"%":"\n• Hasil Vision: Cahaya "+v.vis.luma+"% • Detail "+v.vis.edge+"% • Gerakan "+v.vis.mot+"%"):"";
      var prevV=(L.mem.visions&&L.mem.visions.length>1)?L.mem.visions[L.mem.visions.length-2]:null;
      var cmp=prevV?(isE?"\n• Previous clip memory: "+prevV.res+" ("+prevV.mbps+" Mbps)":"\n• Perbandingan klip sebelumnya: "+prevV.res+" ("+prevV.mbps+" Mbps)"):"";
      return{topic:"video",conf:9,text:isE
        ?"Video analysis ready, "+name+":\n• File: **"+v.ext+" "+v.w+"x"+v.h+"** ("+v.sizeMB+" MB • "+v.mbps+" Mbps)\n• Type: **"+v.ori+"** • Source: **"+v.src+"**"+vInfo+cmp+"\n• Output: **"+v.outW+"x"+v.outH+" "+v.outFps+" FPS** • Est. (Tier "+h.tier+"): **~"+G.fn.fmtDur(v.etaSec)+"**."
        :"Berikut hasil analisa detail video Anda, "+name+":\n• File: **"+v.ext+" "+v.w+"x"+v.h+"** ("+v.sizeMB+" MB • "+v.mbps+" Mbps)\n• Jenis: **"+v.ori+"** • Status: **"+v.qual+"** • Sumber: **"+v.src+"**"+vInfo+cmp+"\n• Target Output: **"+v.outW+"x"+v.outH+" "+v.outFps+" FPS** • Estimasi Tier "+h.tier+": **~"+G.fn.fmtDur(v.etaSec)+"**. Mau saya optimalkan untuk TikTok, FB, WA, atau 2K?"};
    }

    if(wantMem){
      var vc=Object.keys(L.mem.vocab||{}).length,visL=L.mem.visions||[],rL=L.mem.rules||[],fL=L.mem.facts||[],last=L.mem.pref.lastMode||(isE?"none yet":"belum ada");
      var rSample=rL.length?" ("+rL.slice(-3).map(function(x){return x.raw+"→"+x.a;}).join(", ")+")":"";
      var fSample=fL.length?"\n• Catatan khusus: *\""+fL[fL.length-1].t+"\"*":"";
      return{topic:"memory",conf:9,text:isE
        ?"Stored locally on this device, "+name+":\n• Chat: **"+L.mem.chat.length+" msgs** • Vocabulary: **"+vc+" terms**\n• Taught rules: **"+rL.length+"**"+rSample+"\n• Vision clips: **"+visL.length+"** • Last mode: **"+last+"**"+(fL.length?"\n• Saved note: *\""+fL[fL.length-1].t+"\"*":"")
        :"Data lokal yang saya simpan di perangkat Anda, "+name+" 😊\n• Riwayat chat: **"+L.mem.chat.length+" pesan** • Kosa kata: **"+vc+" kata**\n• Aturan diajarkan: **"+rL.length+"**"+rSample+"\n• Profil Vision: **"+visL.length+" klip** • Favorit: **"+last+"**"+fSample};
    }

    if(mt&&sc>=4){
      var ok=mt.act&&L.applyQuick?L.applyQuick(mt.act):true;
      var v2=L.analyzeVideo(),eN=v2?(isE?"New estimate: **~"+G.fn.fmtDur(v2.etaSec)+"**. ":"Estimasi baru video Anda: **~"+G.fn.fmtDur(v2.etaSec)+"**. "):"";
      var tN=(h.tier==="S"||h.tier==="A")?(isE?"Tier "+h.tier+" handles this well":"Tier "+h.tier+" cukup kuat untuk mode ini"):(isE?"Tier "+h.tier+" may take longer":"Tier "+h.tier+" butuh waktu sedikit lebih sabar");
      var txt=(isE?mt.enT:mt.idT).replace(/\{name\}/g,name).replace(/\{tier\}/g,h.tier).replace(/\{etaNote\}/g,eN).replace(/\{tierNote\}/g,tN);
      return{topic:mt.id,conf:6,text:txt+ln(isE,ok)};
    }

    return{topic:"absorbed",conf:0,text:isE
      ?"Thank you for asking, "+name+" 😊 I've absorbed this into my local database. Ask about **TikTok/FB/WA/2K/60FPS**, **device/video check**, or teach me custom replies (e.g. *\"Reply Yo when I say sup\"*)."
      :"Terima kasih pertanyaannya, "+name+" 😊 Sudah saya serap ke database lokal. Anda bisa tanya soal **TikTok/FB/WA/2K/60FPS**, **analisa video & spek HP**, atau ajari saya balasan khusus (contoh: *\"Jawab Hi kalau saya ucap hallo\"*)."};
  }

  function calcDelay(q){
    var base=2100+Math.min(2100,(q||"").length*30),jit=Math.floor(Math.random()*750);
    return Math.max(2000,Math.min(5000,base+jit));
  }

  L.askAsync=async function(raw,onStage){
    var myEp=L.epoch||1,t0=performance.now(),dMs=calcDelay(raw),isE=en();
    if(onStage)onStage("research");
    var mRes=await L.matchParallel(raw);
    if((L.epoch||1)!==myEp)return null;
    var ans=buildLocalAnswer(raw,mRes);

    var cloudAns=null;
    if(ans.conf<5&&navigator.onLine){
      if(onStage)onStage("hybrid");
      cloudAns=await askHybridCloud(raw,isE);
      if((L.epoch||1)!==myEp)return null;
    }

    var elap=performance.now()-t0;
    if(elap<dMs*0.55){
      await new Promise(function(r){setTimeout(r,Math.round(dMs*0.55-elap));});
      if((L.epoch||1)!==myEp)return null;
    }
    if(onStage)onStage("typing");

    if(cloudAns&&cloudAns.text){
      ans={topic:"hybrid_ai",text:cloudAns.text,src:cloudAns.src};
    }
    if(ans.topic!=="reset")L.absorbVisitor(raw,ans.topic);

    var rem=dMs-(performance.now()-t0);
    if(rem>250){
      await new Promise(function(r){setTimeout(r,Math.round(rem));});
      if((L.epoch||1)!==myEp)return null;
    }
    return ans;
  };
})();
