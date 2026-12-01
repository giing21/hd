(function(){
  "use strict";
  var G=window.GiingHD;if(!G||!G.engTools)return;
  G.engTools.encodeAudio=async function(file,dur,mode,job){
    var out={raw:false,packets:[],cfg:null,skipped:false};if(mode==="mute")return out;
    if(G.engTools.passMp4){var pt=await G.engTools.passMp4(file,dur,job);if(pt)return pt;}
    if(typeof AudioEncoder==="undefined"||file.size>48*1048576){out.skipped=true;return out;}
    var ac=null;
    try{
      var AC=window.AudioContext||window.webkitAudioContext;ac=new AC({sampleRate:48000});
      var ab=await file.arrayBuffer(),buf=await ac.decodeAudioData(ab);ab=null;await ac.close();ac=null;
      if(buf&&buf.length>0&&job.active){
        var ch=Math.min(2,buf.numberOfChannels),req=mode==="aac_320"?32e4:(mode==="aac_256"?256e3:(mode==="aac_128"?128e3:192e3)),cfg=null;
        for(var ri=0,rs=[req,192e3,128e3];ri<rs.length;ri++){var c={codec:"mp4a.40.2",numberOfChannels:ch,sampleRate:buf.sampleRate,bitrate:rs[ri]};try{var r=await AudioEncoder.isConfigSupported(c);if(r&&r.supported){cfg=r.config||c;break;}}catch(e){}}
        if(cfg){
          out.cfg=Object.assign({label:"AAC-LC"},cfg);
          var enc=new AudioEncoder({output:function(c,m){if(job.active)out.packets.push({c:c,m:m});},error:function(){}});
          job.aEnc=enc;enc.configure(cfg);
          var sr=cfg.sampleRate,maxS=dur>0?Math.min(buf.length,Math.ceil((dur+0.05)*sr)):buf.length;
          for(var off=0;off<maxS;off+=4096){
            if(!job.active)return out;
            var len=Math.min(4096,maxS-off),pl=new Float32Array(len*ch);
            for(var ci=0;ci<ch;ci++)pl.set(buf.getChannelData(ci).subarray(off,off+len),ci*len);
            var ad=new AudioData({format:"f32-planar",sampleRate:sr,numberOfChannels:ch,numberOfFrames:len,timestamp:Math.round((off/sr)*1e6),data:pl});
            try{enc.encode(ad);}finally{ad.close();}
            if(enc.encodeQueueSize>16)await enc.flush();
          }
          await enc.flush();enc.close();job.aEnc=null;
        }
      }
      buf=null;await new Promise(function(r){setTimeout(r,150);});
    }catch(e){if(ac)try{await ac.close();}catch(x){}out.packets.length=0;out.cfg=null;out.skipped=true;}
    return out;
  };
})();
