(function(){
  "use strict";
  var G=window.GiingHD;if(!G||!G.engHelp)return;
  var dom=G.dom,st=G.state,fn=G.fn,T=G.engTools,MM={off:0,balanced:1,editor_keep:2,ai_upscale:3};
  G.engHelp.prepare=async function(job,safeRetry){
    var dev=G.device||{api:"WebGL",qMax:5,initRate:1.0,setPower:function(){}},rm=dom.resMode.value,ek=dom.engineMode.value,bm=dom.bitrateMode.value;
    var baseD=fn.dims(st.meta.w,st.meta.h,rm,ek==="ai_upscale"||rm==="1440"),baseFps=parseInt(dom.fpsMode.value,10)||60,baseBps=T.bps(bm,baseD.w,baseD.h,baseFps,st.meta.mbps);
    var sp=(G.methods&&G.methods.resolveSpec)?G.methods.resolveSpec(baseD,baseFps,baseBps,bm):{d:baseD,fps:baseFps,bps:baseBps,cfg:{mode:"enhanced",enhanced:true,iosTikTok:false,wdrLocal:false,useVram:true}};
    var d=sp.d,fps=sp.fps,bps=sp.bps,mCfg=sp.cfg,mNum=MM[ek]!==undefined?MM[ek]:3,flRaw=dom.flowMode.value,isAi60=flRaw==="ai60",flw=safeRetry?0:(isAi60?1.05:(parseFloat(flRaw)||0));
    var stab=safeRetry?"off":dom.stabMode.value,nd=parseFloat(dom.ndMode.value)||0,am=dom.audioMode.value,cbr=(safeRetry||mCfg.iosTikTok)?false:dom.strictCbr.checked,keep=dom.keepColor.checked;
    var aaOn=dom.aaToggle?dom.aaToggle.checked:true,aiRt=!safeRetry&&dom.aiRtToggle&&dom.aiRtToggle.checked,hdrOn=(dom.hdrToggle&&dom.hdrToggle.checked)||mCfg.wdrLocal,sh=st.meta.sharpAuto||0.55;
    var vCfg=await T.pickV(d.w,d.h,fps,bps,cbr,mCfg.iosTikTok||(mCfg.mode==="enhanced"&&(d.w*d.h)<=2700000));
    if(!vCfg)throw new Error(G.i18n?G.i18n.t("Encoder H.264 tidak mendukung resolusi/FPS ini.","H.264 encoder unsupported."):"H.264 unsupported.");
    if(!job.active)return null;
    var aud=await T.encodeAudio(st.file,st.meta.dur,am,job);if(!job.active)return null;
    var pg=G.vram?G.vram.createTarget(mCfg.useVram):T.paged(),mux=G.engHelp.setupMux(pg,d,aud);
    var gpu=(!safeRetry&&G.createWebGPU)?await G.createWebGPU(d.w,d.h,function(){if(job.gov)job.gov.onGpuLost();}):null;
    if(!job.active){if(gpu&&gpu.destroy)gpu.destroy();if(pg)pg.clear();return null;}
    if(!gpu)gpu=G.createGPU(d.w,d.h);
    var cpu=G.createCpuEngine?G.createCpuEngine(stab,flw>0||aiRt,st.meta.w,st.meta.h):{push:function(){return{x:0,y:0,zoom:1,cut:false};},destroy:function(){}};
    job.gpu=gpu;job.cpu=cpu;dev.setPower("active",d.w+"x"+d.h+" • "+(gpu.isWebGPU?"WebGPU":dev.api)+(mCfg.useVram?" • VRAM":"")+' • <span id="ghd_uiFps">UI 60 FPS</span>');
    return{dev:dev,d:d,fps:fps,mCfg:mCfg,mNum:mNum,isAi60:isAi60,flw:flw,nd:nd,keep:keep,aaOn:aaOn,aiRt:aiRt,hdrOn:hdrOn,sh:sh,vCfg:vCfg,aud:aud,pg:pg,mux:mux,gpu:gpu,cpu:cpu};
  };
  G.engHelp.makePusher=function(job,ctx,vEnc,onErr,onPct){
    var f0=false,t0=0,pT=0,idx=0,fps=ctx.fps,kInt=fps*2,dUs=Math.round(1e6/fps),ss={x:0,y:0,zoom:1,cut:false};
    function slot(i,al,fa){
      if(!job.active||job.gpuLost)return;if(job.gov)job.gov.start();
      var dyn=(ctx.aiRt&&G.evalAiRt)?G.evalAiRt(ss,ctx.sh,G.filterState,ctx.aaOn,ctx.keep):{sharp:ctx.sh,aa:ctx.aaOn};
      var rp={sx:ss.x,sy:ss.y,zoom:ss.zoom,mode:ctx.mNum,sharp:dyn.sharp,keepColor:ctx.keep,flowAmt:ss.cut?0:fa,flowAlpha:ss.cut?1:al,nd:ctx.nd,aa:dyn.aa,hdr:ctx.hdrOn,fltId:dyn.fltId,fltStr:dyn.fltStr};
      if(job.gov)job.gov.tune(rp);ctx.gpu.render(rp);
      var vf=new VideoFrame(ctx.gpu.canvas,{timestamp:Math.round(i*1e6/fps),duration:dUs});
      try{vEnc.encode(vf,{keyFrame:(i%kInt)===0});}finally{vf.close();if(job.gov)job.gov.end();}
    }
    return{
      count:function(){return idx;},
      push:function(src,mt){
        if(!job.active)return;if(job.gpuLost){job.abortOffline=true;onErr(new Error("GPU_LOST"));return;}
        if(job.wd)job.wd.touch(mt);
        if(!f0){f0=true;t0=pT=mt;ctx.gpu.upload(src);ss=ctx.cpu.push(src);slot(0,1,0);idx=1;}
        else if(mt>pT+0.0005){ctx.gpu.upload(src);ss=ctx.cpu.push(src);var rP=pT-t0,rC=mt-t0,sp=rC-rP,lim=Math.min(8,Math.ceil(fps/6)),lp=0,eff=(ctx.isAi60&&sp<=(1.15/fps))?0:ctx.flw;while((idx/fps)<=rC+0.0002&&lp<lim){slot(idx,sp>0.0001?Math.max(0,Math.min(1,((idx/fps)-rP)/sp)):1,eff);idx++;lp++;}if((idx/fps)<rC-(1/fps))idx=Math.floor(rC*fps);pT=mt;}
        if(st.meta.dur>0)onPct(Math.min(95,10+Math.round((mt/st.meta.dur)*85)));
      }
    };
  };
})();
    
