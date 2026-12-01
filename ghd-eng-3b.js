(function(){
  "use strict";
  var G=window.GiingHD;if(!G)return;
  G.runRtFallback=async function(opt){
    var st=G.state,job=opt.job,d=opt.d,fps=opt.fps,dev=opt.dev,vEnc=opt.vEnc,qLim=opt.qLim;
    var vid=document.createElement("video");vid.muted=true;vid.playsInline=true;vid.preload="auto";
    vid.style.cssText="position:fixed;width:2px;height:2px;opacity:.001;pointer-events:none;left:-9999px;top:0;";
    document.body.appendChild(vid);
    var vu=URL.createObjectURL(st.file);job.video=vid;job.videoUrl=vu;vid.src=vu;
    await new Promise(function(ok,ko){vid.onloadeddata=ok;vid.onerror=function(){ko(new Error("Video load error."));};vid.load();});
    if(!job.active)return;
    if(isFinite(vid.duration)&&vid.duration>0)st.meta.dur=vid.duration;
    var curR=(Math.max(d.w,d.h)>=2400||fps>=90)?Math.min(dev.initRate,0.75):dev.initRate,calm=0,pz=false;
    vid.playbackRate=curR;
    function adapt(mt){
      if(!job.active||pz||vid.paused||vid.ended)return;
      if(st.meta.dur>0&&mt>st.meta.dur-1.5)return;
      if(vEnc.encodeQueueSize>=qLim){
        calm=0;pz=true;vid.pause();
        if(curR>0.5){curR=Math.max(0.5,+(curR-0.15).toFixed(2));vid.playbackRate=curR;}
        var t0w=performance.now();
        (function w(){if(!job.active)return;if(vEnc.encodeQueueSize<=Math.max(2,qLim-3)||(performance.now()-t0w)>350){pz=false;if(!vid.ended)vid.play().catch(function(){});}else setTimeout(w,12);})();
      }else if(vEnc.encodeQueueSize<=2&&curR<1.0&&++calm>=40){calm=0;curR=Math.min(1.0,+(curR+0.1).toFixed(2));vid.playbackRate=curR;}
    }
    function onF(now,moObj){
      if(!job.active||opt.hasErr())return;
      var mt=(moObj&&typeof moObj.mediaTime==="number")?moObj.mediaTime:vid.currentTime;
      opt.pushF(vid,mt);adapt(mt);
      if(!vid.ended&&job.active){if(vid.requestVideoFrameCallback)job.vfcId=vid.requestVideoFrameCallback(onF);else job.rafId=requestAnimationFrame(function(t){onF(t,null);});}
    }
    await new Promise(function(ok,ko){
      opt.setHooks(ok,ko);vid.onended=ok;vid.onerror=function(){ko(new Error("Decoder stopped."));};
      if(vid.requestVideoFrameCallback)job.vfcId=vid.requestVideoFrameCallback(onF);else job.rafId=requestAnimationFrame(function(t){onF(t,null);});
      vid.play().catch(function(){ko(new Error("Tap Start Render again."));});
    });
  };
})();
