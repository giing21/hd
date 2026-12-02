(function(){
  "use strict";
  var G=window.GiingHD;if(!G||!G.dom||!G.createGPU||!G.engTools||!G.engTools.encodeAudio||!G.engHelp)return;
  var dom=G.dom,st=G.state,fn=G.fn,T=G.engTools;
  G.engReady=true;if(st.file&&st.supported){dom.renderBtn.disabled=false;fn.resetBtn();}
  function tr(i,e){return G.i18n?G.i18n.t(i,e):i;}
  dom.cancelBtn.addEventListener("click",function(){if(!st.job)return;st.job.canceled=true;if(st.job.gov){st.job.gov.stop();st.job.gov=null;}fn.cleanup(st.job);if(G.boost)G.boost.setActive(false);if(G.guard)G.guard.finish(false,true);dom.progressWrap.classList.remove("show");fn.resetBtn();fn.alert(dom.statusAlert,tr("Proses render dibatalkan.","Render process canceled."));});
  dom.renderBtn.addEventListener("click",function(){if(!st.file||st.job||!st.supported)return;if(typeof Mp4Muxer==="undefined"){fn.alert(dom.statusAlert,tr("Library MP4 sedang dimuat, tunggu 2 detik.","MP4 library loading, wait 2s."));return;}if(G.guard){var fe=G.guard.checkFile(st.file,st.meta.dur),ge=fe||G.guard.canStart();if(ge){fn.alert(dom.statusAlert,ge);return;}}dom.autoModal.classList.remove("show");runRender(false);});
  async function runRender(safeRetry){
    if(!safeRetry)fn.alert(dom.statusAlert,"");dom.resultCard.classList.remove("show");fn.unloadPreview();fn.unloadResult();
    if(G.guard){G.guard.lock();if(G.guard.challenge)await G.guard.challenge();}if(G.boost)G.boost.setActive(true);
    var wall0=performance.now(),curPct=2;
    dom.renderBtn.disabled=true;dom.renderBtn.textContent=tr("Sedang Memproses...","Processing...");dom.cancelBtn.classList.add("show");dom.videoInput.disabled=true;dom.progressWrap.classList.add("show");fn.progress(2,"0s • "+tr("Sedang diproses","Processing"));
    var job={active:true,canceled:false,abortOffline:false,gpuLost:false,gov:null,uiTick:null,wd:null,rafId:null,vfcId:null,gpu:null,cpu:null,video:null,videoUrl:null,vDec:null,vEnc:null,aEnc:null,wakeLock:null};
    st.job=job;var pg=null,gov=G.gov?G.gov.create(job):null;job.gov=gov;
    if(navigator.wakeLock&&navigator.wakeLock.request)navigator.wakeLock.request("screen").then(function(l){if(job.active)job.wakeLock=l;else l.release();}).catch(function(){});
    job.uiTick=setInterval(function(){if(!job.active)return;if(!G.boost||!G.boost.isScrolling())fn.progress(curPct,fn.fmtDur((performance.now()-wall0)/1000)+" • "+tr("Sedang diproses","Processing"));if(G.guard)G.guard.beat();},1000);
    try{
      curPct=6;var ctx=await G.engHelp.prepare(job,safeRetry);if(!ctx||!job.active)return;pg=ctx.pg;
      var encErr=null,inOff=true,resRt=null,rejRt=null,vEnc=new VideoEncoder({output:function(c,m){if(job.active)ctx.mux.addVideoChunk(c,T.bt709(m));},error:function(e){encErr=e;}});job.vEnc=vEnc;vEnc.configure(ctx.vCfg);
      var qLim=Math.max(5,ctx.dev.qMax),ps=G.engHelp.makePusher(job,ctx,vEnc,function(e){encErr=e;if(rejRt)rejRt(e);},function(p){curPct=p;});
      if(G.createWatchdog)job.wd=G.createWatchdog({job:job,getDur:function(){return st.meta.dur;},isOffline:function(){return inOff;},onNote:function(m){fn.alert(dom.statusAlert,m);},onFinishTail:function(){if(resRt)resRt();},onNudge:function(n){if(job.video&&!job.video.ended)try{job.video.currentTime=Math.min((st.meta.dur||999)-0.05,job.video.currentTime+0.05);job.video.play().catch(function(){});}catch(e){}fn.alert(dom.statusAlert,"AI Auto-Fix ("+n+"/3)...");},onFatal:function(){if(rejRt)rejRt(new Error("STALL"));}});
      var usedOff=false;if(!safeRetry&&G.decodeOffline)usedOff=await G.decodeOffline(st.file,st.meta,job,qLim,ps.push,function(){ctx.hdrOn=true;});inOff=false;
      if(!usedOff&&job.active&&!encErr&&!job.gpuLost&&G.engHelp.rtLoop)await G.engHelp.rtLoop({job:job,d:ctx.d,fps:ctx.fps,dev:ctx.dev,vEnc:vEnc,qLim:qLim,pushF:ps.push,hasErr:function(){return!!encErr;},setHooks:function(ok,ko){resRt=ok;rejRt=ko;}});
      if(!job.active)return;if(encErr)throw encErr;curPct=97;if(gov){gov.stop();job.gov=null;}if(job.wd){job.wd.stop();job.wd=null;}
      await vEnc.flush();vEnc.close();job.vEnc=null;if(G.boost)G.boost.setActive(false);fn.cleanup(job);
      await G.engHelp.finish({mux:ctx.mux,pg:pg,d:ctx.d,fps:ctx.fps,idx:ps.count(),wall0:wall0,gpu:ctx.gpu,usedOff:usedOff,aud:ctx.aud,mCfg:ctx.mCfg});pg=null;
    }catch(er){var cnl=job.canceled;if(gov){gov.stop();job.gov=null;}if(pg){pg.clear();pg=null;}if(G.boost)G.boost.setActive(false);fn.cleanup(job);if(!cnl&&!safeRetry){fn.alert(dom.statusAlert,"AI Auto-Fix: Safe WebGL2 VBR...");setTimeout(function(){runRender(true);},350);return;}if(G.guard)G.guard.finish(false,false);dom.progressWrap.classList.remove("show");fn.resetBtn();if(!cnl)fn.alert(dom.statusAlert,er&&er.message?er.message:tr("Render gagal. Coba turunkan resolusi.","Render failed. Try lowering resolution."));}
  }
})();
