(function(){
  var B=window.GhdBoot;if(!B)return;
  var sA=["/hd/ghd-ui-1.js","/hd/ghd-ui-2.js","/hd/ghd-ui-3.js","/hd/ghd-i18n-p1.js","/hd/ghd-i18n-p2.js","/hd/ghd-i18n-p3.js","/hd/ghd-i18n.js","/hd/ghd-i18n-seo.js","/hd/ghd-device.js","/hd/ghd-guard.js","/hd/ghd-game-boost.js","/hd/ghd-vram.js","/hd/ghd-source-ai.js","/hd/ghd-ai-api.js","/hd/ghd-ai-scan.js","/hd/ghd-ui-4b.js","/hd/ghd-ui-4.js","/hd/ghd-methods.js"];
  var sB=["/hd/ghd-ai-gov.js","/hd/ghd-motion.js","/hd/ghd-cpu-worker.js","/hd/ghd-gpu-1.js","/hd/ghd-gpu-2.js","/hd/ghd-gpu-3.js","/hd/ghd-webgpu.js","/hd/ghd-eng-1.js","/hd/ghd-faststart.js","/hd/ghd-decoder-2.js","/hd/ghd-decoder.js","/hd/ghd-recover.js","/hd/ghd-eng-2b.js","/hd/ghd-eng-2.js","/hd/ghd-eng-3b.js","/hd/ghd-eng-3c.js","/hd/ghd-eng-3a.js","/hd/ghd-eng-3.js","/hd/ghd-preview-2.js","/hd/ghd-preview.js","/hd/ghd-live-db-1.js","/hd/ghd-live-db-2.js","/hd/ghd-live-db-3.js","/hd/ghd-live-1.js","/hd/ghd-live-2a.js","/hd/ghd-live-2.js","/hd/ghd-live-ui.js"];
  var bOn=false,evts=["pointerdown","touchstart","click","keydown","scroll","dragover","change"];
  function bootB(){
    if(bOn)return;bOn=true;
    evts.forEach(function(ev){window.removeEventListener(ev,bootB);});
    Promise.all([
      B.loadExt(["https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/build/mp4-muxer.min.js","https://unpkg.com/mp4-muxer@5.1.3/build/mp4-muxer.min.js"]),
      B.loadExt(["https://cdn.jsdelivr.net/npm/mp4box@0.5.2/dist/mp4box.all.min.js","https://unpkg.com/mp4box@0.5.2/dist/mp4box.all.min.js"]),
      Promise.all(sB.map(B.fetchMod))
    ]).then(function(r){
      if(!r[0])B.showErr("CDN mp4-muxer failed.");
      B.execChunked(sB,r[2],function(f){
        var G=window.GiingHD,miss=[];
        if(!G)miss.push("GiingHD");
        else{
          if(G.updateBps)G.updateBps();
          if(G.i18n&&G.i18n.lang()==="en")G.i18n.apply("en");
          if(!G.createGPU)miss.push("gpu-3");
          if(!G.engTools||!G.engTools.encodeAudio)miss.push("eng-2");
          if(!G.engHelp||!G.engHelp.setupMux||!G.engHelp.rtLoop)miss.push("eng-3b");
          if(!G.engHelp||!G.engHelp.finish)miss.push("eng-3c");
          if(!G.engHelp||!G.engHelp.prepare)miss.push("eng-3a");
          if(!G.engReady)miss.push("eng-3");
        }
        if(f||miss.length)B.showErr("Modul belum siap: "+(miss.join(", ")||"reload")+". Muat ulang halaman.");
      });
    });
  }
  Promise.all(sA.map(B.fetchMod)).then(function(cA){
    B.execChunked(sA,cA,function(fA){
      var G=window.GiingHD;
      if(fA||!G||!G.dom){B.showErr("UI load error. Reload page.");return;}
      G.bootADone=true;
      if(G.i18n){if(G.i18n.lang()==="en")G.i18n.apply("en");else if(G.i18n.a11y)G.i18n.a11y(false);}
      evts.forEach(function(ev){window.addEventListener(ev,bootB,{once:true,passive:true});});
    });
  });
})();
