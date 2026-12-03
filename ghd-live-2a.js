(function(){
  "use strict";
  if(!/\/hd-tools/i.test(location.pathname))return;
  var G=window.GiingHD;if(!G||!G.liveAI||!G.dom)return;
  var L=G.liveAI,dom=G.dom,wrk=null,wSeq=0,wMap={},idleTm=0;

  var SLANG={vidio:"video",vid:"video",burem:"buram",tt:"tiktok",ig:"instagram",wa:"whatsapp",donlot:"download",dwnload:"download",ilang:"hilang",patah2:"patah",kotak2:"kotak",gede:"besar",gmn:"gimana",knp:"kenapa",bgt:"banget",pke:"pakai",utk:"untuk",gak:"tidak",ga:"tidak",gk:"tidak",tdk:"tidak",nggak:"tidak",udh:"sudah",blm:"belum",bsa:"bisa",uk:"ukuran",sz:"size",hp:"hp"};

  function normQ(q){
    var toks=(q||"").toLowerCase().replace(/[^a-z0-9\s]/g," ").split(/\s+/).filter(Boolean);
    for(var i=0;i<toks.length;i++)if(SLANG[toks[i]])toks[i]=SLANG[toks[i]];
    return{text:toks.join(" "),toks:toks};
  }

  function scoreLocal(q,db){
    var n=normQ(q),s=n.text,toks=n.toks,best=null,bs=0;
    for(var i=0;i<db.length;i++){
      var it=db[i],sc=0;
      for(var j=0;j<it.k.length;j++){
        var kw=it.k[j];
        if(kw.indexOf(" ")!==-1){if(s.indexOf(kw)!==-1)sc+=it.w*2.2;}
        else{for(var t=0;t<toks.length;t++){if(toks[t]===kw)sc+=it.w*1.6;else if(toks[t].length>=4&&kw.length>=4&&toks[t].indexOf(kw)===0)sc+=it.w*0.9;}}
      }
      if(sc>bs){bs=sc;best=it;}
    }
    return{match:bs>=2?best:null,score:bs,norm:s};
  }

  var wCode='var SL='+JSON.stringify(SLANG)+';self.onmessage=function(e){var d=e.data,db=d.db||[],toks=(d.q||"").toLowerCase().replace(/[^a-z0-9\\s]/g," ").split(/\\s+/).filter(Boolean);for(var i=0;i<toks.length;i++)if(SL[toks[i]])toks[i]=SL[toks[i]];var s=toks.join(" "),best=null,bs=0;for(var a=0;a<db.length;a++){var it=db[a],sc=0;for(var j=0;j<it.k.length;j++){var kw=it.k[j];if(kw.indexOf(" ")!==-1){if(s.indexOf(kw)!==-1)sc+=it.w*2.2;}else{for(var t=0;t<toks.length;t++){if(toks[t]===kw)sc+=it.w*1.6;else if(toks[t].length>=4&&kw.length>=4&&toks[t].indexOf(kw)===0)sc+=it.w*0.9;}}}if(sc>bs){bs=sc;best=it;}}self.postMessage({id:d.id,match:bs>=2?best:null,score:bs,norm:s});};';

  function touchIdle(){clearTimeout(idleTm);idleTm=setTimeout(function(){if(wrk){try{wrk.terminate();}catch(e){}wrk=null;}},60000);}
  function getWorker(){
    if(wrk)return wrk;
    try{
      var b=new Blob([wCode],{type:"application/javascript"}),u=URL.createObjectURL(b);
      wrk=new Worker(u);URL.revokeObjectURL(u);
      wrk.onmessage=function(e){var cb=wMap[e.data.id];if(cb){delete wMap[e.data.id];cb(e.data);}touchIdle();};
      wrk.onerror=function(){wrk=null;Object.keys(wMap).forEach(function(k){var fn=wMap[k];delete wMap[k];fn(null);});};
    }catch(e){wrk=null;}
    return wrk;
  }

  L.matchParallel=function(q){
    var db=G.LIVE_CS_DB||[],w=getWorker();
    if(w){
      touchIdle();
      return new Promise(function(res){
        var id=++wSeq,tm=setTimeout(function(){delete wMap[id];res(scoreLocal(q,db));},450);
        wMap[id]=function(out){clearTimeout(tm);res(out||scoreLocal(q,db));};
        w.postMessage({id:id,q:q,db:db});
      });
    }
    return new Promise(function(res){setTimeout(function(){res(scoreLocal(q,db));},0);});
  };

  L.applyQuick=function(mode){
    if(G.state&&G.state.job&&G.state.job.active)return false;
    var tx=document.getElementById("ghd_txMethod"),ios=document.getElementById("ghd_ttIos"),vr=document.getElementById("ghd_vramOn");
    if(mode==="ios"){
      dom.platformPreset.value="reels_60";dom.resMode.value="1080";dom.fpsMode.value="60";
      if(tx){tx.value="enhanced";tx.dispatchEvent(new Event("change"));}
      if(ios){ios.checked=true;ios.dispatchEvent(new Event("change"));}
      L.mem.pref.lastMode="TikTok iPhone iOS";
    }else if(mode==="wa"){
      dom.platformPreset.value="wa_hd";dom.platformPreset.dispatchEvent(new Event("change"));
      L.mem.pref.lastMode="WhatsApp Status HD";
    }else if(mode==="game"){
      if(dom.filterSelect){dom.filterSelect.value="2";dom.filterSelect.dispatchEvent(new Event("change"));}
      if(dom.aaToggle&&!dom.aaToggle.checked){dom.aaToggle.checked=true;dom.aaToggle.dispatchEvent(new Event("change"));}
      L.mem.pref.lastMode="Game / Anti-Glitter";
    }else if(mode==="color"){
      if(dom.keepColor&&!dom.keepColor.checked){dom.keepColor.checked=true;dom.keepColor.dispatchEvent(new Event("change"));}
      L.mem.pref.lastMode="Jaga Warna Asli";
    }else if(mode==="fps60"){
      dom.fpsMode.value="60";if(dom.flowMode){dom.flowMode.value="ai60";dom.flowMode.dispatchEvent(new Event("change"));}
      L.mem.pref.lastMode="AI 60FPS Smooth";
    }else if(mode==="stab"){
      if(dom.stabMode){dom.stabMode.value="auto";dom.stabMode.dispatchEvent(new Event("change"));}
      L.mem.pref.lastMode="Stabilizer Auto";
    }else if(mode==="small"){
      dom.platformPreset.value="wa_hd";dom.platformPreset.dispatchEvent(new Event("change"));
      L.mem.pref.lastMode="Ukuran Ringan 6.5M";
    }else if(mode==="master2k"){
      dom.platformPreset.value="custom";dom.resMode.value="1440";dom.fpsMode.value="60";dom.bitrateMode.value="24";
      if(tx){tx.value="native";tx.dispatchEvent(new Event("change"));}
      L.mem.pref.lastMode="Master 2K 60FPS";
    }else if(mode==="turbo"){
      if(vr&&!vr.checked){vr.checked=true;vr.dispatchEvent(new Event("change"));}
      dom.platformPreset.value="reels_60";dom.resMode.value="1080";dom.fpsMode.value="60";dom.bitrateMode.value="auto";
      if(L.hw.tier!=="S"){dom.flowMode.value="0";dom.stabMode.value="off";}
      if(tx){tx.value="enhanced";tx.dispatchEvent(new Event("change"));}
      L.mem.pref.lastMode="Mode Cepat Tier "+L.hw.tier;
    }
    if(G.updateBps)G.updateBps();L.saveMem();
    return true;
  };
})();
