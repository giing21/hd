(function(){
  "use strict";
  if(!/\/hd-tools/i.test(location.pathname))return;
  var G=window.GiingHD;if(!G||!G.liveAI||!G.dom)return;
  var L=G.liveAI,dom=G.dom,wrk=null,wSeq=0,wMap={},idleTm=0;

  var SLANG={vidio:"video",vid:"video",burem:"buram",hallo:"halo",helo:"halo",helooo:"halo",hii:"hi",heii:"hai",hey:"hai",woy:"halo",p:"halo",ka:"kak",kaka:"kak",tt:"tiktok",ig:"instagram",fb:"facebook",wa:"whatsapp",medsos:"sosmed",donlot:"download",dwnload:"download",ilang:"hilang",patah2:"patah",kotak2:"kotak",gede:"besar",gmn:"gimana",knp:"kenapa",bgt:"banget",pke:"pakai",utk:"untuk",gak:"tidak",ga:"tidak",gk:"tidak",tdk:"tidak",nggak:"tidak",udh:"sudah",blm:"belum",bsa:"bisa",uk:"ukuran",sz:"size",andro:"android"};

  function fold(w){return w.replace(/(.)\1+/g,"$1");}
  function edit1(a,b){
    var la=a.length,lb=b.length;if(Math.abs(la-lb)>1)return false;if(a===b)return true;
    if(la===lb){var df=[];for(var i=0;i<la;i++)if(a[i]!==b[i]){df.push(i);if(df.length>2)return false;}return df.length===1||(df.length===2&&df[1]===df[0]+1&&a[df[0]]===b[df[1]]&&a[df[1]]===b[df[0]]);}
    var sh=la<lb?a:b,lg=la<lb?b:a,si=0,li=0,d=0;
    while(si<sh.length&&li<lg.length){if(sh[si]===lg[li]){si++;li++;}else{if(++d>1)return false;li++;}}
    return true;
  }

  function scoreCore(q,db,sl){
    var raw=(q||"").toLowerCase().replace(/[^a-z0-9\s]/g," ").split(/\s+/).filter(Boolean),toks=[],folds=[];
    for(var i=0;i<raw.length;i++){
      var w=raw[i],fw=fold(w),m=sl[w]||sl[fw]||w;
      toks.push(m);folds.push(fold(m));
    }
    var s=toks.join(" "),fs=folds.join(" "),best=null,bs=0,bh=0;
    for(var a=0;a<db.length;a++){
      var it=db[a],sc=0,hits=0;
      for(var j=0;j<it.k.length;j++){
        var kw=it.k[j],fkw=fold(kw),matched=false;
        if(kw.indexOf(" ")!==-1){if(s.indexOf(kw)!==-1||fs.indexOf(fkw)!==-1){sc+=it.w*2.4;matched=true;}}
        else{
          for(var t=0;t<toks.length;t++){
            var tk=toks[t],ft=folds[t];
            if(tk===kw||ft===fkw){sc+=it.w*1.6;matched=true;break;}
            else if(tk.length>=4&&kw.length>=4&&(tk.indexOf(kw)===0||ft.indexOf(fkw)===0)){sc+=it.w*0.95;matched=true;break;}
            else if(tk.length>=5&&kw.length>=5&&edit1(tk,kw)){sc+=it.w*1.15;matched=true;break;}
          }
        }
        if(matched)hits++;
      }
      if(sc>bs||(sc===bs&&hits>bh)){bs=sc;bh=hits;best=it;}
    }
    return{match:bs>=2?best:null,score:bs,hits:bh,norm:s};
  }

  var wCode='var SL='+JSON.stringify(SLANG)+';'+fold.toString()+';'+edit1.toString()+';'+scoreCore.toString()+';self.onmessage=function(e){var r=scoreCore(e.data.q,e.data.db||[],SL);r.id=e.data.id;self.postMessage(r);};';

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
        var id=++wSeq,tm=setTimeout(function(){delete wMap[id];res(scoreCore(q,db,SLANG));},450);
        wMap[id]=function(out){clearTimeout(tm);res(out||scoreCore(q,db,SLANG));};
        w.postMessage({id:id,q:q,db:db});
      });
    }
    return new Promise(function(res){setTimeout(function(){res(scoreCore(q,db,SLANG));},0);});
  };

  function setIos(on){var ios=document.getElementById("ghd_ttIos");if(ios&&ios.checked!==on){ios.checked=on;ios.dispatchEvent(new Event("change"));}}

  L.applyQuick=function(mode){
    if(G.state&&G.state.job&&G.state.job.active)return false;
    var tx=document.getElementById("ghd_txMethod"),vr=document.getElementById("ghd_vramOn");
    if(mode==="ios"){
      dom.platformPreset.value="reels_60";dom.resMode.value="1080";dom.fpsMode.value="60";dom.bitrateMode.value="auto";
      if(tx){tx.value="enhanced";tx.dispatchEvent(new Event("change"));}
      setIos(true);L.mem.pref.lastMode="TikTok iPhone iOS";
    }else if(mode==="tiktok_and"||mode==="fb_reels"){
      dom.platformPreset.value="reels_60";dom.resMode.value="1080";dom.fpsMode.value="60";dom.bitrateMode.value="auto";
      if(tx){tx.value="enhanced";tx.dispatchEvent(new Event("change"));}
      setIos(false);L.mem.pref.lastMode=mode==="fb_reels"?"Facebook / FB Reels 60FPS":"TikTok / Reels Android 60FPS";
    }else if(mode==="wa"){
      setIos(false);dom.platformPreset.value="wa_hd";dom.platformPreset.dispatchEvent(new Event("change"));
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
    }else if(mode==="fps90"){
      setIos(false);dom.platformPreset.value="custom";dom.fpsMode.value="90";
      if(tx){tx.value="native";tx.dispatchEvent(new Event("change"));}
      L.mem.pref.lastMode="Full Master Native 90FPS";
    }else if(mode==="stab"){
      if(dom.stabMode){dom.stabMode.value="auto";dom.stabMode.dispatchEvent(new Event("change"));}
      L.mem.pref.lastMode="Stabilizer Auto";
    }else if(mode==="small"){
      setIos(false);dom.platformPreset.value="wa_hd";dom.platformPreset.dispatchEvent(new Event("change"));
      L.mem.pref.lastMode="Ukuran Ringan 6.5M";
    }else if(mode==="master2k"){
      setIos(false);dom.platformPreset.value="custom";dom.resMode.value="1440";dom.fpsMode.value="60";dom.bitrateMode.value="24";
      if(tx){tx.value="native";tx.dispatchEvent(new Event("change"));}
      L.mem.pref.lastMode="Master 2K 60FPS";
    }else if(mode==="turbo"){
      setIos(false);if(vr&&!vr.checked){vr.checked=true;vr.dispatchEvent(new Event("change"));}
      dom.platformPreset.value="reels_60";dom.resMode.value="1080";dom.fpsMode.value="60";dom.bitrateMode.value="auto";
      if(L.hw.tier!=="S"){dom.flowMode.value="0";dom.stabMode.value="off";}
      if(tx){tx.value="enhanced";tx.dispatchEvent(new Event("change"));}
      L.mem.pref.lastMode="Mode Cepat Tier "+L.hw.tier;
    }
    if(G.updateBps)G.updateBps();L.saveMem();
    return true;
  };
})();
