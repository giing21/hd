(function(){
  "use strict";
  var G=window.GiingHD;if(!G||!G.dom||!G.createGPU||!G.dom.reAnalyzeBtn||!G.prevHelp)return;
  var dom=G.dom,st=G.state,fn=G.fn,H=G.prevHelp;
  var btn=document.createElement("button");btn.type="button";btn.className="ghd-btn ghd-subbtn";btn.style.cssText="margin-top:6px;color:#4ade80;border-color:rgba(34,197,94,.4);";btn.textContent="Preview GPU: Asli vs Hasil (Slider)";
  dom.reAnalyzeBtn.parentNode.insertBefore(btn,dom.reAnalyzeBtn.nextSibling);
  var wrap=document.createElement("div");wrap.style.cssText="display:none;margin-top:10px;padding:10px;background:#0f172a;border:1px solid #38bdf8;border-radius:10px;";
  wrap.innerHTML='<div style="display:flex;justify-content:space-between;font-size:11.5px;margin-bottom:6px;"><span style="color:#cbd5e1;">◀ Asli</span><b style="color:#38bdf8;">Preview GPU</b><span style="color:#4ade80;">Hasil ▶</span></div><div id="ghd_baS" style="background:#000;border-radius:8px;overflow:hidden;border:1px solid #2b384f;text-align:center;"></div><input id="ghd_baR" type="range" min="0" max="100" value="50" style="width:100%;margin-top:8px;accent-color:#38bdf8;" /><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px;"><button id="ghd_baG" type="button" class="ghd-btn ghd-subbtn" style="margin:0;padding:7px;">Ambil Frame</button><button id="ghd_baX" type="button" class="ghd-btn ghd-subbtn" style="margin:0;padding:7px;color:#fca5a5;">Tutup</button></div>';
  dom.previewBox.parentNode.insertBefore(wrap,dom.previewBox.nextSibling);
  var stage=document.getElementById("ghd_baS"),rng=document.getElementById("ghd_baR"),gBtn=document.getElementById("ghd_baG"),xBtn=document.getElementById("ghd_baX"),pGpu=null,snap=null,open=false;
  function close(){open=false;wrap.style.display="none";if(pGpu){pGpu.destroy();pGpu=null;}if(snap){snap.width=snap.height=1;snap=null;}stage.innerHTML="";}
  function draw(){if(open)H.draw(pGpu,rng);}
  function build(src,sw,sh){var d=fn.dims(sw||720,sh||1280,"720",false);if(!snap)snap=document.createElement("canvas");snap.width=d.w;snap.height=d.h;snap.getContext("2d").drawImage(src,0,0,d.w,d.h);if(pGpu)pGpu.destroy();pGpu=G.createGPU(d.w,d.h);pGpu.canvas.style.cssText="width:100%;max-height:280px;object-fit:contain;display:block;margin:0 auto;";stage.innerHTML="";stage.appendChild(pGpu.canvas);pGpu.upload(snap);pGpu.upload(snap);open=true;wrap.style.display="block";draw();}
  function grab(){if(!st.file||st.job)return;if(dom.previewVideo.readyState>=2&&dom.previewVideo.videoWidth>0){build(dom.previewVideo,dom.previewVideo.videoWidth,dom.previewVideo.videoHeight);return;}btn.disabled=true;H.grabVideo(st.file,st.meta.dur,build,function(){btn.disabled=false;});}
  btn.addEventListener("click",grab);gBtn.addEventListener("click",grab);xBtn.addEventListener("click",close);rng.addEventListener("input",draw);
  [dom.engineMode,dom.filterSelect,dom.ndMode,dom.keepColor,dom.hdrToggle].forEach(function(el){if(el)el.addEventListener("change",draw);});
  var txM=document.getElementById("ghd_txMethod");if(txM)txM.addEventListener("change",draw);
  dom.filterStr.addEventListener("input",draw);dom.platformPreset.addEventListener("change",function(){setTimeout(draw,30);});
  dom.modalApply.addEventListener("click",function(){setTimeout(draw,30);});dom.previewVideo.addEventListener("seeked",function(){if(open)grab();});
  dom.renderBtn.addEventListener("click",close,true);dom.videoInput.addEventListener("change",close,true);
})();
