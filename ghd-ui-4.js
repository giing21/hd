(function(){
  "use strict";
  var G=window.GiingHD;if(!G||!G.dom||!G.dom.platformPreset)return;
  var dom=G.dom,st=G.state,fn=G.fn,flt=G.filterState,pickSeq=0;
  function tr(i,e){return G.i18n?G.i18n.t(i,e):i;}
  function updateBps(){
    if(!dom.bpsAdvice)return;
    var r=dom.resMode.value,fps=parseInt(dom.fpsMode.value,10)||60,bm=dom.bitrateMode.value;
    var baseD=st.meta.w?fn.dims(st.meta.w,st.meta.h,r,dom.engineMode.value==="ai_upscale"||r==="1440"):null;
    var baseBps=(G.engTools&&baseD)?G.engTools.bps(bm,baseD.w,baseD.h,fps,st.meta.mbps):0;
    var sp=(baseD&&G.methods&&G.methods.resolveSpec)?G.methods.resolveSpec(baseD,fps,baseBps,bm):{d:baseD,fps:fps,bps:baseBps,note:""};
    var out=sp.d,mp=out?Math.max(0.45,(out.w*out.h)/2073600):(r==="720"?0.5:(r==="1440"?1.78:1)),fMul=sp.fps>=90?1.45:(sp.fps<=30?0.65:1);
    dom.bpsAdvice.innerHTML="Bitrate Ideal: <b style='color:#22c55e;'>"+(8*mp*fMul).toFixed(1)+"–"+(15*mp*fMul).toFixed(1)+" Mbps VBR</b>"+(out?" • Output Aktual: <b>"+out.w+"x"+out.h+" "+sp.fps+"fps</b>":"")+(sp.bps?" • Target: <b style='color:#38bdf8;'>"+(sp.bps/1e6).toFixed(1)+"M</b>":"")+(sp.note?" <span style='color:#fde68a;'>("+sp.note+")</span>":"");
  }
  G.updateBps=updateBps;
  function applyP(p){
    dom.resMode.value=p.res;dom.fpsMode.value=p.fps;dom.bitrateMode.value=p.bps;dom.audioMode.value=p.audio;dom.engineMode.value=p.engine;dom.flowMode.value=p.flow;dom.stabMode.value=p.stab;dom.ndMode.value=p.nd;dom.strictCbr.checked=!!p.cbr;dom.keepColor.checked=!!p.keepColor;
    if(dom.aaToggle)dom.aaToggle.checked=p.aa!==false;if(dom.aiRtToggle)dom.aiRtToggle.checked=p.aiRt!==false;if(dom.hdrToggle&&p.hdr!==undefined)dom.hdrToggle.checked=!!p.hdr;
    if(p.fltId!==undefined){dom.filterSelect.value=String(p.fltId);syncFlt();}
    updateBps();
  }
  dom.platformPreset.addEventListener("change",function(){var p=G.PRESETS[dom.platformPreset.value];if(p)applyP(p);});
  dom.resMode.addEventListener("change",function(){dom.platformPreset.value="custom";updateBps();});
  dom.bitrateMode.addEventListener("change",function(){dom.platformPreset.value="custom";updateBps();});
  dom.engineMode.addEventListener("change",updateBps);
  dom.fpsMode.addEventListener("change",function(){dom.platformPreset.value="custom";updateBps();});
  dom.flowMode.addEventListener("change",function(){if(dom.flowMode.value==="ai60"&&parseInt(dom.fpsMode.value,10)<60){dom.fpsMode.value="60";updateBps();}});
  if(dom.aaToggle)dom.aaToggle.addEventListener("change",function(){dom.engineMode.dispatchEvent(new Event("change"));});
  function syncFlt(){
    var id=parseInt(dom.filterSelect.value,10)||0,pct=parseInt(dom.filterStr.value,10)||80,s=Math.max(0.15,Math.min(1,pct/100)),item=G.FILTERS[0];
    for(var i=0;i<G.FILTERS.length;i++)if(G.FILTERS[i].id===id){item=G.FILTERS[i];break;}
    flt.id=id;flt.str=id?s:0;flt.name=item.name;dom.fltDesc.textContent=item.desc;dom.fltStrVal.textContent=pct+"%";dom.fltStrWrap.style.display=id?"block":"none";dom.fltBadge.textContent=id?item.name.split(" (")[0]:"None";dom.fltBadge.style.color=id?"#22c55e":"#94a3b8";
  }
  dom.filterSelect.addEventListener("change",syncFlt);dom.filterStr.addEventListener("input",syncFlt);syncFlt();updateBps();
  dom.modalApply.addEventListener("click",function(){if(st.rec){dom.platformPreset.value=st.rec.key;applyP(st.rec.cfg);}dom.autoModal.classList.remove("show");});
  dom.modalCancel.addEventListener("click",function(){dom.autoModal.classList.remove("show");});
  dom.reAnalyzeBtn.addEventListener("click",function(){if(G.uiRec)G.uiRec.open();});
  if(typeof VideoEncoder!=="undefined"&&typeof VideoFrame!=="undefined")st.supported=true;else fn.alert(dom.browserAlert,tr("Browser tidak mendukung WebCodecs.","Browser lacks WebCodecs."));
  dom.playResBtn.addEventListener("click",function(){if(!st.resultUrl)return;dom.resultVideo.src=st.resultUrl;dom.resultVideo.load();dom.resultVidBox.classList.add("show");dom.playResBtn.style.display="none";});
  function onFile(file){
    if(st.job)return;var mySeq=++pickSeq;fn.alert(dom.statusAlert,"");dom.autoModal.classList.remove("show");
    if(!file||!file.type||file.type.indexOf("video")!==0){fn.alert(dom.statusAlert,tr("Pilih file video valid.","Select a valid video file."));return;}
    fn.unloadPreview();fn.unloadResult();dom.resultCard.classList.remove("show");
    st.file=file;st.meta.dur=0;dom.renderBtn.disabled=true;st.previewUrl=URL.createObjectURL(file);
    dom.fileName.textContent=file.name;dom.metaSize.textContent=fn.bytes(file.size);dom.metaDur.textContent=dom.metaRes.textContent="...";dom.metaQual.textContent="Review 1s...";dom.metaSource.textContent="Scanning...";dom.fileInfo.classList.add("show");
    var handled=false,metaTm=0;
    function proceed(){
      if(handled||mySeq!==pickSeq)return;handled=true;clearTimeout(metaTm);
      st.meta.w=dom.previewVideo.videoWidth||1080;st.meta.h=dom.previewVideo.videoHeight||1920;
      var rd=dom.previewVideo.duration;st.meta.dur=(isFinite(rd)&&rd>0)?rd:0;
      dom.metaRes.textContent=st.meta.w+"x"+st.meta.h;dom.metaDur.textContent=st.meta.dur>0?fn.time(st.meta.dur):"Auto";
      var gErr=G.guard?G.guard.checkFile(file,st.meta.dur):"";if(gErr){fn.unloadPreview();fn.alert(dom.statusAlert,gErr);return;}
      if(file.size>=30*1048576)fn.unloadPreview();else dom.previewBox.classList.add("show");
      var runRec=function(sc){if(G.uiRec)G.uiRec.build(file,sc,function(){return mySeq===pickSeq;});};
      if(G.scanVideo1s)G.scanVideo1s(file,st.meta,runRec);else runRec(null);
    }
    dom.previewVideo.onloadedmetadata=function(){if(handled&&mySeq===pickSeq&&isFinite(dom.previewVideo.duration)&&dom.previewVideo.duration>0){st.meta.dur=dom.previewVideo.duration;dom.metaDur.textContent=fn.time(st.meta.dur);}proceed();};
    dom.previewVideo.onerror=function(){if(!handled&&mySeq===pickSeq){clearTimeout(metaTm);fn.unloadPreview();fn.alert(dom.statusAlert,tr("Video gagal dibaca.","Failed to read video."));}};
    metaTm=setTimeout(proceed,2500);dom.previewVideo.src=st.previewUrl;dom.previewVideo.load();
  }
  dom.videoInput.addEventListener("change",function(e){var f=e.target.files&&e.target.files[0];if(f)onFile(f);try{e.target.value="";}catch(x){}});
  dom.uploadZone.addEventListener("dragover",function(e){e.preventDefault();dom.uploadZone.classList.add("over");});
  dom.uploadZone.addEventListener("dragleave",function(){dom.uploadZone.classList.remove("over");});
  dom.uploadZone.addEventListener("drop",function(e){e.preventDefault();dom.uploadZone.classList.remove("over");if(e.dataTransfer.files[0])onFile(e.dataTransfer.files[0]);});
})();
