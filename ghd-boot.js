(function(){
  var B=window.GhdBoot;if(!B)return;
  var sA=["/hd/ghd-ui-1.js","/hd/ghd-ui-2.js","/hd/ghd-ui-3.js","/hd/ghd-i18n-p1.js","/hd/ghd-i18n-p2.js","/hd/ghd-i18n-p3.js","/hd/ghd-i18n.js","/hd/ghd-i18n-seo.js","/hd/ghd-device.js","/hd/ghd-guard.js","/hd/ghd-game-boost.js","/hd/ghd-vram.js","/hd/ghd-source-ai.js","/hd/ghd-ai-api.js","/hd/ghd-ai-scan.js","/hd/ghd-ui-4b.js","/hd/ghd-ui-4.js","/hd/ghd-methods.js"];
  var sB=["/hd/ghd-ai-gov.js","/hd/ghd-motion.js","/hd/ghd-cpu-worker.js","/hd/ghd-gpu-1.js","/hd/ghd-gpu-2.js","/hd/ghd-gpu-3.js","/hd/ghd-webgpu.js","/hd/ghd-eng-1.js","/hd/ghd-faststart.js","/hd/ghd-decoder-2.js","/hd/ghd-decoder.js","/hd/ghd-recover.js","/hd/ghd-eng-2b.js","/hd/ghd-eng-2.js","/hd/ghd-eng-3b.js","/hd/ghd-eng-3c.js","/hd/ghd-eng-3a.js","/hd/ghd-eng-3.js","/hd/ghd-preview-2.js","/hd/ghd-preview.js"];
  function runBOrList(bName,list,done){
    B.fetchBundle(bName).then(function(code){
      if(code){try{var s=document.createElement("script");s.textContent=code;document.body.appendChild(s);done(0);return;}catch(e){}}
      Promise.all(list.map(B.fetchMod)).then(function(cs){B.execChunked(list,cs,done);});
    });
  }
  var bOn=false,evts=["pointerdown","touchstart","click","keydown","scroll","dragover","change"];
  function bootB(){
    if(bOn)return;bOn=true;
    evts.forEach(function(ev){window.removeEventListener(ev,bootB);});
    var pMux=B.loadExt(["https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/build/mp4-muxer.min.js","https://unpkg.com/mp4-muxer@5.1.3/build/mp4-muxer.min.js"]);
    var pBox=B.loadExt(["https://cdn.jsdelivr.net/npm/mp4box@0.5.2/dist/mp4box.all.min.js","https://unpkg.com/mp4box@0.5.2/dist/mp4box.all.min.js"]);
    var pEng=new Promise(function(ok){runBOrList("dist/ghd-eng.bundle.js",sB,ok);});
    Promise.all([pMux,pBox,pEng]).then(function(r){
      if(!r[0])B.showErr("CDN mp4-muxer failed.");
      var G=window.GiingHD,miss=[];
      if(!G)miss.push("GiingHD");
      else{
        if(G.updateBps)G.updateBps();
        if(G.i18n&&G.i18n.apply)G.i18n.apply(G.i18n.lang());
        if(!G.createGPU)miss.push("gpu-3");
        if(!G.engTools||!G.engTools.encodeAudio)miss.push("eng-2");
        if(!G.engHelp||!G.engHelp.setupMux||!G.engHelp.rtLoop)miss.push("eng-3b");
        if(!G.engHelp||!G.engHelp.finish)miss.push("eng-3c");
        if(!G.engHelp||!G.engHelp.prepare)miss.push("eng-3a");
        if(!G.engReady)miss.push("eng-3");
      }
      if(r[2]||miss.length)B.showErr("Modul belum siap: "+(miss.join(", ")||"reload")+". Muat ulang halaman.");
    });
  }
  runBOrList("dist/ghd-ui.bundle.js",sA,function(fA){
    var G=window.GiingHD;
    if(fA||!G||!G.dom){B.showErr("UI load error. Reload page.");return;}
    if(G.i18n&&G.i18n.apply)G.i18n.apply(G.i18n.lang());
    evts.forEach(function(ev){window.addEventListener(ev,bootB,{once:true,passive:true});});
  });
})();
