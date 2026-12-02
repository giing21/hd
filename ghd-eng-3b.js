(function(){
  "use strict";
  var G=window.GiingHD;if(!G)return;
  G.engHelp=G.engHelp||{};
  G.engHelp.setupMux=function(pg,d,aud){
    var mo={target:pg.target,video:{codec:"avc",width:d.w,height:d.h},fastStart:false,firstTimestampBehavior:"offset"};
    if(aud.cfg&&aud.packets.length)mo.audio={codec:"aac",numberOfChannels:aud.cfg.numberOfChannels,sampleRate:aud.cfg.sampleRate};
    var mux=new Mp4Muxer.Muxer(mo);
    if(aud.cfg&&aud.packets.length){
      if(aud.raw){var aM={decoderConfig:{codec:"mp4a.40.2",numberOfChannels:aud.cfg.numberOfChannels,sampleRate:aud.cfg.sampleRate,description:aud.cfg.description}};for(var i=0;i<aud.packets.length;i++){var p=aud.packets[i];mux.addAudioChunkRaw(p.d,"key",p.t,p.dur,i===0?aM:undefined);}}
      else for(var j=0;j<aud.packets.length;j++)mux.addAudioChunk(aud.packets[j].c,aud.packets[j].m);
      aud.packets.length=0;
    }
    return mux;
  };
  G.engHelp.rtLoop=async function(opt){
    var st=G.state,job=opt.job,d=opt.d,fps=opt.fps,dev=opt.dev,vEnc=opt.vEnc,qLim=opt.qLim;
    var vid=document.createElement("video");vid.muted=true;vid.playsInline=true;vid.preload="auto";
    vid.style.cssText="position:fixed;width:2px;height:2px;opacity:.001;pointer-events:none;left:-9999px;top:0;";
    document.body.appendChild(vid);var vu=URL.createObjectURL(st.file);job.video=vid;job.videoUrl=vu;vid.src=vu;
    await new Promise(function(ok,ko){vid.onloadeddata=ok;vid.onerror=function(){ko(new Error("Video load error."));};vid.load();});
    if(!job.active)return;if(isFinite(vid.duration)&&vid.duration>0)st.meta.dur=vid.duration;
    var curR=(Math.max(d.w,d.h)>=2400||fps>=90)?Math.min(dev.initRate,0.75):dev.initRate,calm=0,pz=false;vid.playbackRate=curR;
    function adapt(mt){
      if(!job.active||pz||vid.paused||vid.ended)return;if(st.meta.dur>0&&mt>st.meta.dur-1.5)return;
      var hot=job.gov&&job.gov.level()>=2;
      if(hot&&curR>0.55){curR=0.55;vid.playbackRate=curR;calm=0;}
      if(vEnc.encodeQueueSize>=qLim){
        calm=0;pz=true;vid.pause();if(curR>0.5){curR=Math.max(0.5,+(curR-0.15).toFixed(2));vid.playbackRate=curR;}
        var t0w=performance.now();
        (function w(){if(!job.active)return;if(vEnc.encodeQueueSize<=Math.max(2,qLim-3)||(performance.now()-t0w)>350){pz=false;if(!vid.ended)vid.play().catch(function(){});}else setTimeout(w,12);})();
      }else if(!hot&&vEnc.encodeQueueSize<=2&&curR<1.0&&++calm>=40){calm=0;curR=Math.min(1.0,+(curR+0.1).toFixed(2));vid.playbackRate=curR;}
    }
    function onF(now,moObj){
      if(!job.active||opt.hasErr())return;var mt=(moObj&&typeof moObj.mediaTime==="number")?moObj.mediaTime:vid.currentTime;
      opt.pushF(vid,mt);adapt(mt);
      if(!vid.ended&&job.active){if(vid.requestVideoFrameCallback)job.vfcId=vid.requestVideoFrameCallback(onF);else job.rafId=requestAnimationFrame(function(t){onF(t,null);});}
    }
    await new Promise(function(ok,ko){opt.setHooks(ok,ko);vid.onended=ok;vid.onerror=function(){ko(new Error("Decoder stopped."));};if(vid.requestVideoFrameCallback)job.vfcId=vid.requestVideoFrameCallback(onF);else job.rafId=requestAnimationFrame(function(t){onF(t,null);});vid.play().catch(function(){ko(new Error("Tap Start Render again."));});});
  };
})();
