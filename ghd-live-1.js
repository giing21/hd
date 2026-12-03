(function(){
  "use strict";
  if(!/\/hd-tools/i.test(location.pathname))return;
  var G=window.GiingHD;if(!G||!G.dom)return;
  var KM="ghd_live_mem_v2",KG="ghd_hw_gpu_v1",DBN="ghd_cs_brain_db",dirty=false,idbTm=0;
  var mem={chat:[],pref:{},bench:{fpsPerMp:0,runs:0},vocab:{},visions:[],rules:[],facts:[],userName:"",lastTopic:"",notes:[],resetAt:0};
  try{var r=JSON.parse(localStorage.getItem(KM)||"null");if(r&&typeof r==="object")mem=Object.assign(mem,r);}catch(e){}
  if(!Array.isArray(mem.rules))mem.rules=[];
  if(!Array.isArray(mem.facts))mem.facts=[];
  var has=Object.prototype.hasOwnProperty;

  function normKey(s){return String(s||"").toLowerCase().replace(/[^a-z0-9\s]/g," ").replace(/\s+/g," ").trim();}
  function foldKey(s){return normKey(s).replace(/(.)\1+/g,"$1");}

  function getTimeCtx(isE){
    var d=new Date(),h=d.getHours(),mn=d.getMinutes(),hh=(h<10?"0":"")+h,mm=(mn<10?"0":"")+mn;
    var daysId=["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"];
    var daysEn=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
    var partId=h>=4&&h<11?"pagi":(h>=11&&h<15?"siang":(h>=15&&h<18?"sore":"malam"));
    var partEn=h>=4&&h<12?"morning":(h>=12&&h<18?"afternoon":"evening");
    var greet=isE?("Good "+partEn):("Selamat "+partId);
    return{hour:h,timeStr:hh+":"+mm,day:isE?daysEn[d.getDay()]:daysId[d.getDay()],part:isE?partEn:partId,greet:greet,dateStr:d.toLocaleDateString(isE?"en-US":"id-ID",{day:"numeric",month:"long",year:"numeric"})};
  }

  function idbSync(wObj,cb){
    if(!window.indexedDB){if(cb)cb(null);return;}
    try{
      var req=indexedDB.open(DBN,1);
      req.onupgradeneeded=function(){if(!req.result.objectStoreNames.contains("brain"))req.result.createObjectStore("brain");};
      req.onsuccess=function(){
        var db=req.result,tx=db.transaction("brain",wObj?"readwrite":"readonly"),st=tx.objectStore("brain");
        if(wObj){st.put(wObj,"state");tx.oncomplete=function(){db.close();};}
        else{var g=st.get("state");g.onsuccess=function(){db.close();if(cb)cb(g.result||null);};g.onerror=function(){db.close();if(cb)cb(null);};}
      };
      req.onerror=function(){if(cb)cb(null);};
    }catch(e){if(cb)cb(null);}
  }

  function pruneVocab(){
    var v=mem.vocab||{},ks=Object.keys(v);if(ks.length<=250)return;
    ks.sort(function(a,b){return (v[b]||0)-(v[a]||0);});
    var nv={};for(var i=0;i<220;i++)nv[ks[i]]=v[ks[i]];
    mem.vocab=nv;
  }

  function saveMem(immediate){
    dirty=true;pruneVocab();
    try{
      mem.chat=(mem.chat||[]).slice(-40);mem.visions=(mem.visions||[]).slice(-15);
      mem.notes=(mem.notes||[]).slice(-20);mem.rules=(mem.rules||[]).slice(-30);mem.facts=(mem.facts||[]).slice(-20);
      localStorage.setItem(KM,JSON.stringify(mem));
    }catch(e){}
    clearTimeout(idbTm);
    if(immediate)idbSync(mem);
    else idbTm=setTimeout(function(){idbSync(mem);},400);
  }

  function clearMem(){
    dirty=true;G.liveAI.epoch=(G.liveAI.epoch||0)+1;
    mem.chat=[];mem.vocab={};mem.notes=[];mem.visions=[];mem.rules=[];mem.facts=[];mem.lastTopic="";mem.userName="";mem.resetAt=Date.now();
    saveMem(true);
  }

  idbSync(null,function(s){
    if(dirty||!s||typeof s!=="object")return;
    if((s.resetAt||0)<(mem.resetAt||0))return;
    if((s.chat&&s.chat.length>(mem.chat||[]).length)||(s.rules&&s.rules.length>(mem.rules||[]).length)){
      mem=Object.assign(mem,s);
      if(!Array.isArray(mem.rules))mem.rules=[];
      if(!Array.isArray(mem.facts))mem.facts=[];
      try{localStorage.setItem(KM,JSON.stringify(mem));}catch(e){}
    }
  });

  function learnRule(trig,ans){
    var k=normKey(trig),fk=foldKey(trig),a=String(ans||"").trim().slice(0,220);
    if(!k||!a)return false;
    var found=false;
    for(var i=0;i<mem.rules.length;i++){
      if(mem.rules[i].fk===fk){mem.rules[i]={k:k,fk:fk,raw:trig.trim().slice(0,80),a:a,at:Date.now()};found=true;break;}
    }
    if(!found)mem.rules.push({k:k,fk:fk,raw:trig.trim().slice(0,80),a:a,at:Date.now()});
    saveMem(true);return true;
  }

  function forgetRule(trig){
    var fk=foldKey(trig);if(!fk)return false;
    var n0=mem.rules.length;
    mem.rules=mem.rules.filter(function(r){return r.fk!==fk&&r.k!==normKey(trig);});
    if(mem.rules.length!==n0){saveMem(true);return true;}
    return false;
  }

  function findRule(raw){
    var k=normKey(raw),fk=foldKey(raw);if(!k||!mem.rules.length)return null;
    for(var i=mem.rules.length-1;i>=0;i--){var r=mem.rules[i];if(k===r.k||fk===r.fk)return r;}
    for(var j=mem.rules.length-1;j>=0;j--){var r2=mem.rules[j];if(r2.fk.length>=4&&((" "+fk+" ").indexOf(" "+r2.fk+" ")!==-1))return r2;}
    return null;
  }

  function learnFact(txt){
    var f=String(txt||"").trim().slice(0,180);if(!f)return false;
    if(!mem.facts.some(function(x){return normKey(x.t)===normKey(f);}))mem.facts.push({t:f,at:Date.now()});
    saveMem(true);return true;
  }

  function probeDevice(){
    var ua=navigator.userAgent||"",isIOS=/iPhone|iPad|iPod/i.test(ua),isAnd=/Android/i.test(ua),mob=/Android|iPhone|iPod/i.test(ua),tab=/iPad|Tablet|Android(?!.*Mobile)/i.test(ua);
    var form=tab?"Tablet / iPad":(mob?(isIOS?"iPhone (iOS)":"Smartphone Android"):"PC / Laptop");
    var cores=navigator.hardwareConcurrency||4,ram=navigator.deviceMemory||0,gpu="",webgpu=!!navigator.gpu;
    try{gpu=sessionStorage.getItem(KG)||"";}catch(e){}
    if(!gpu&&!(G.state&&G.state.job&&G.state.job.active)){
      gpu="Standard GPU";
      try{
        var c=document.createElement("canvas"),gl=c.getContext("webgl2")||c.getContext("webgl");
        if(gl){var ext=gl.getExtension("WEBGL_debug_renderer_info");if(ext)gpu=gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)||gpu;var lc=gl.getExtension("WEBGL_lose_context");if(lc)lc.loseContext();}
        c.width=c.height=1;
      }catch(e){}
      gpu=gpu.replace(/ANGLE \((?:[^,]+,\s*)?([^,)]+).*/,"$1").slice(0,38);
      try{sessionStorage.setItem(KG,gpu);}catch(e){}
    }
    var sc=(cores>=8?3:(cores>=6?2:1))+(ram>=8||(!mob&&!tab)?3:(ram>=6?2:(ram>=4?1:0)))+(webgpu?2:0);
    if(/RTX|GTX|Radeon|Apple M|Apple GPU|Adreno \(TM\) [78]|Adreno 7|Immortalis|Xclipse/i.test(gpu))sc+=3;
    else if(/Adreno \(TM\) 6|Mali-G7|Mali-G6/i.test(gpu))sc+=2;
    var tier=sc>=9?"S":(sc>=6?"A":(sc>=4?"B":"C"));
    var qMax=tier==="S"?8:(tier==="A"?6:(tier==="B"?4:3)),rate=tier==="S"?1.0:(tier==="A"?0.95:(tier==="B"?0.8:0.65));
    if(G.device){G.device.qMax=qMax;G.device.initRate=rate;}
    return{form:form,isIOS:isIOS,isAnd:isAnd,cores:cores,ram:ram,gpu:gpu||"Standard GPU",webgpu:webgpu,tier:tier,qMax:qMax,rate:rate,freeGB:0};
  }

  var hw=probeDevice();
  if(navigator.storage&&navigator.storage.estimate){navigator.storage.estimate().then(function(e){if(e&&e.quota)hw.freeGB=+(((e.quota-(e.usage||0))/1073741824).toFixed(1));}).catch(function(){});}

  function analyzeVideo(){
    var f=G.state&&G.state.file,m=G.state&&G.state.meta;if(!f||!m||!m.w)return null;
    var w=m.w,h=m.h,sh=Math.min(w,h),lg=Math.max(w,h),ar=+(lg/Math.max(1,sh)).toFixed(2);
    var ori=h>w?"Vertikal (Reels/TikTok/WA)":(ar>=2.0?"Ultra-Wide Gaming / HP":"Landscape 16:9 (YouTube)");
    var dur=m.dur||10,mbps=m.mbps||((f.size*8)/(dur*1e6)),mp=(w*h)/1e6,mpm=mbps/Math.max(0.2,mp);
    var ext=(f.name.split(".").pop()||"mp4").toUpperCase();
    var qual=mpm<1.6?"Kompresi Berat (Buram)":(mpm<3.5?"Menengah (Butuh Penajaman)":"Tinggi (Bersih / Master)");
    var rec=G.state.rec||{},sc=m.scan||null,spd=mem.bench.fpsPerMp>0?mem.bench.fpsPerMp:(hw.tier==="S"?42:(hw.tier==="A"?24:(hw.tier==="B"?14:8)));
    var outD=G.fn.dims(w,h,G.dom.resMode.value,G.dom.engineMode.value==="ai_upscale"||G.dom.resMode.value==="1440");
    var outFps=parseInt(G.dom.fpsMode.value,10)||60,etaSec=Math.max(4,Math.round((dur*outFps*((outD.w*outD.h)/1e6))/Math.max(4,spd)));
    var vis=sc?{luma:Math.round(sc.luma*100),dark:Math.round(sc.dark*100),edge:Math.round(sc.edge*100),mot:Math.round(sc.mot*100)}:null;
    return{name:f.name,ext:ext,sizeMB:+(f.size/1048576).toFixed(1),w:w,h:h,ori:ori,dur:dur,mbps:+mbps.toFixed(1),qual:qual,src:rec.srcLabel||"Umum",vis:vis,outW:outD.w,outH:outD.h,outFps:outFps,etaSec:etaSec};
  }

  function absorbVisitor(text,topic){
    var s=(text||"").trim();if(!s)return;
    var nm=s.match(/(?:nama\s+saya|panggil\s+saya|kenalin\s+saya|my\s+name\s+is|call\s+me)\s+(?:adalah\s+)?([a-zA-Z]{2,16})\b/i);
    if(nm&&!/^(admin|bot|kak|kakak|bang|bro|min|user|video|render)$/i.test(nm[1]))mem.userName=nm[1][0].toUpperCase()+nm[1].slice(1).toLowerCase();
    var words=s.toLowerCase().replace(/[^a-z0-9\s]/g," ").split(/\s+/),bad={constructor:1,__proto__:1,prototype:1,tostring:1,valueof:1,hasownproperty:1};
    for(var i=0;i<words.length;i++){
      var wd=words[i];
      if(wd.length>=2&&wd.length<=20&&!bad[wd])mem.vocab[wd]=(has.call(mem.vocab,wd)?Number(mem.vocab[wd])||0:0)+1;
    }
    if(topic)mem.lastTopic=topic;
    var v=analyzeVideo();
    if(v){
      var sig=v.name+"_"+v.sizeMB;
      if(!mem.visions.some(function(x){return x.sig===sig;}))mem.visions.push({sig:sig,at:Date.now(),ext:v.ext,res:v.w+"x"+v.h,mbps:v.mbps,ori:v.ori,vis:v.vis});
    }
    if(s.length>=12&&topic!=="vision_auto"&&topic!=="teach")mem.notes.push({at:Date.now(),t:topic||"general",q:s.slice(0,120)});
    saveMem();
  }

  function learnRender(outW,outH,fps,dur,wallSec){
    if(!wallSec||wallSec<2||!dur)return;
    var spd=(dur*fps*((outW*outH)/1e6))/wallSec;
    mem.bench.fpsPerMp=mem.bench.runs?+((mem.bench.fpsPerMp*0.6+spd*0.4).toFixed(1)):+spd.toFixed(1);
    mem.bench.runs=(mem.bench.runs||0)+1;saveMem();
  }

  G.liveAI={hw:hw,mem:mem,epoch:1,getTimeCtx:getTimeCtx,saveMem:saveMem,clearMem:clearMem,learnRule:learnRule,forgetRule:forgetRule,findRule:findRule,learnFact:learnFact,analyzeVideo:analyzeVideo,absorbVisitor:absorbVisitor,learnRender:learnRender,active:true};
  document.addEventListener("visibilitychange",function(){if(G.liveAI)G.liveAI.active=!document.hidden;});
})();
