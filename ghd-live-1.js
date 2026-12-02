(function(){
  "use strict";
  if(!/\/hd-tools/i.test(location.pathname))return;
  var G=window.GiingHD;if(!G||!G.dom)return;
  var KM="ghd_live_mem_v1",mem={chat:[],pref:{},bench:{fpsPerMp:0,runs:0}};
  try{var r=JSON.parse(localStorage.getItem(KM)||"null");if(r&&Array.isArray(r.chat))mem=Object.assign(mem,r);}catch(e){}
  function saveMem(){try{mem.chat=mem.chat.slice(-28);localStorage.setItem(KM,JSON.stringify(mem));}catch(e){}}

  function probeDevice(){
    var ua=navigator.userAgent||"",mob=/Android|iPhone|iPod/i.test(ua),tab=/iPad|Tablet|Android(?!.*Mobile)/i.test(ua);
    var form=tab?"Tablet / iPad":(mob?(/iPhone/i.test(ua)?"iPhone (iOS)":"Smartphone Android"):"PC / Laptop");
    var cores=navigator.hardwareConcurrency||4,ram=navigator.deviceMemory||0,gpu="Standard GPU",webgpu=!!navigator.gpu;
    try{
      var c=document.createElement("canvas"),gl=c.getContext("webgl2")||c.getContext("webgl");
      if(gl){var ext=gl.getExtension("WEBGL_debug_renderer_info");if(ext)gpu=gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)||gpu;var lc=gl.getExtension("WEBGL_lose_context");if(lc)lc.loseContext();}
      c.width=c.height=1;
    }catch(e){}
    var sc=(cores>=8?3:(cores>=6?2:1))+(ram>=8||(!mob&&!tab)?3:(ram>=6?2:(ram>=4?1:0)))+(webgpu?2:0);
    if(/RTX|GTX|Radeon|Apple M|Apple GPU|Adreno \(TM\) [78]|Adreno 7|Immortalis|Xclipse/i.test(gpu))sc+=3;
    else if(/Adreno \(TM\) 6|Mali-G7|Mali-G6/i.test(gpu))sc+=2;
    var tier=sc>=9?"S":(sc>=6?"A":(sc>=4?"B":"C"));
    var qMax=tier==="S"?8:(tier==="A"?6:(tier==="B"?4:3));
    var rate=tier==="S"?1.0:(tier==="A"?0.95:(tier==="B"?0.8:0.65));
    if(G.device){G.device.qMax=qMax;G.device.initRate=rate;}
    return{form:form,cores:cores,ram:ram,gpu:gpu.replace(/ANGLE \((?:[^,]+,\s*)?([^,)]+).*/,"$1").slice(0,38),webgpu:webgpu,tier:tier,qMax:qMax,rate:rate,freeGB:0};
  }

  var hw=probeDevice();
  if(navigator.storage&&navigator.storage.estimate){navigator.storage.estimate().then(function(e){if(e&&e.quota)hw.freeGB=+(((e.quota-(e.usage||0))/1073741824).toFixed(1));}).catch(function(){});}

  function analyzeVideo(){
    var f=G.state&&G.state.file,m=G.state&&G.state.meta;
    if(!f||!m||!m.w)return null;
    var w=m.w,h=m.h,sh=Math.min(w,h),lg=Math.max(w,h),ar=+(lg/Math.max(1,sh)).toFixed(2);
    var ori=h>w?"Vertikal (Reels/TikTok/WA)":(ar>=2.0?"Ultra-Wide Gaming / HP":"Landscape 16:9 (YouTube)");
    var dur=m.dur||10,mbps=m.mbps||((f.size*8)/(dur*1e6)),mp=(w*h)/1e6,mpm=mbps/Math.max(0.2,mp);
    var ext=(f.name.split(".").pop()||"mp4").toUpperCase();
    var qual=mpm<1.6?"Kompresi Berat (Buram)":(mpm<3.5?"Menengah (Butuh Penajaman)":"Tinggi (Bersih / Master)");
    var rec=G.state.rec||{},spd=mem.bench.fpsPerMp>0?mem.bench.fpsPerMp:(hw.tier==="S"?42:(hw.tier==="A"?24:(hw.tier==="B"?14:8)));
    var outD=G.fn.dims(w,h,G.dom.resMode.value,G.dom.engineMode.value==="ai_upscale"||G.dom.resMode.value==="1440");
    var outFps=parseInt(G.dom.fpsMode.value,10)||60,etaSec=Math.max(4,Math.round((dur*outFps*((outD.w*outD.h)/1e6))/Math.max(4,spd)));
    return{name:f.name,ext:ext,sizeMB:+(f.size/1048576).toFixed(1),w:w,h:h,ori:ori,dur:dur,mbps:+mbps.toFixed(1),qual:qual,src:rec.srcLabel||"Umum",outW:outD.w,outH:outD.h,outFps:outFps,etaSec:etaSec};
  }

  function learnRender(outW,outH,fps,dur,wallSec){
    if(!wallSec||wallSec<2||!dur)return;
    var spd=(dur*fps*((outW*outH)/1e6))/wallSec;
    mem.bench.fpsPerMp=mem.bench.runs?+((mem.bench.fpsPerMp*0.6+spd*0.4).toFixed(1)):+spd.toFixed(1);
    mem.bench.runs=(mem.bench.runs||0)+1;saveMem();
  }

  G.liveAI={hw:hw,mem:mem,saveMem:saveMem,analyzeVideo:analyzeVideo,learnRender:learnRender,active:true};
  document.addEventListener("visibilitychange",function(){if(G.liveAI)G.liveAI.active=!document.hidden;});
})();
  
