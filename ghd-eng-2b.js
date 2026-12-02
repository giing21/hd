(function(){
  "use strict";
  var G=window.GiingHD;if(!G||!G.engTools)return;
  function asc(sr,ch){
    var r=[96000,88200,64000,48000,44100,32000,24000,22050,16000,12000,11025,8000,7350],i=r.indexOf(sr);if(i<0)i=3;
    return new Uint8Array([(2<<3)|(i>>1),((i&1)<<7)|((ch||2)<<3)]);
  }
  G.engTools.passMp4=async function(file,dur,job){
    if(typeof MP4Box==="undefined"||!/mp4|quicktime|m4v/i.test(file.type+file.name))return null;
    try{
      var mp4=MP4Box.createFile(),raw=[],cfg=null,noAud=false,ready=false,maxUs=dur>0?Math.round((dur+0.15)*1e6):0;
      mp4.onReady=function(info){
        ready=true;
        if(!info.audioTracks||!info.audioTracks.length){noAud=true;return;}
        var tr=null;for(var i=0;i<info.audioTracks.length;i++)if(/mp4a/i.test(info.audioTracks[i].codec||"")){tr=info.audioTracks[i];break;}
        if(!tr)return;
        var sr=(tr.audio&&tr.audio.sample_rate)||48000,ch=Math.min(2,(tr.audio&&tr.audio.channel_count)||2),desc=null;
        try{var es=mp4.getTrackById(tr.id).mdia.minf.stbl.stsd.entries[0].esds;if(es&&es.esd&&es.esd.descs[0]&&es.esd.descs[0].descs[0])desc=es.esd.descs[0].descs[0].data;}catch(e){}
        cfg={codec:"mp4a.40.2",numberOfChannels:ch,sampleRate:sr,description:desc||asc(sr,ch),label:"AAC"};
        mp4.setExtractionOptions(tr.id,null,{nbSamples:500});mp4.start();
      };
      mp4.onSamples=function(id,u,smp){
        for(var i=0;i<smp.length;i++){var s=smp[i],ts=Math.round((s.cts/(s.timescale||48000))*1e6);raw.push({d:new Uint8Array(s.data),ts:ts,dur:Math.max(1,Math.round((s.duration/(s.timescale||48000))*1e6))});}
        if(smp.length)try{mp4.releaseUsedSamples(id,smp[smp.length-1].number);}catch(e){}
      };
      var SL=4*1024*1024,startOff=0;
      if(G.decHelp&&G.decHelp.probe){
        var pr=await G.decHelp.probe(mp4,file,job,function(){return ready;});
        if(!job.active||!ready)return null;
        if(noAud)return{raw:false,packets:[],cfg:null,skipped:false};
        if(!cfg)return null;
        startOff=pr.fEnd;
        if(pr.jmp>1){var sk=mp4.seek(0,true);startOff=(sk&&typeof sk.offset==="number")?sk.offset:0;}
      }
      for(var off=startOff;off<file.size;off+=SL){
        if(!job.active)return null;
        var ab=await file.slice(off,Math.min(off+SL,file.size)).arrayBuffer();ab.fileStart=off;mp4.appendBuffer(ab);ab=null;
        if(noAud)return{raw:false,packets:[],cfg:null,skipped:false};
        await new Promise(function(r){setTimeout(r,2);});
      }
      mp4.flush();if(noAud)return{raw:false,packets:[],cfg:null,skipped:false};
      if(cfg&&raw.length){
        raw.sort(function(a,b){return a.ts-b.ts;});
        var t0=raw[0].ts,last=-1,pkts=[];
        for(var j=0;j<raw.length;j++){var it=raw[j],rel=Math.max(0,it.ts-t0);if(maxUs&&rel>maxUs)continue;if(rel<=last)rel=last+1;last=rel;pkts.push({d:it.d,t:rel,dur:it.dur});}
        raw.length=0;if(pkts.length)return{raw:true,packets:pkts,cfg:cfg,skipped:false};
      }
    }catch(e){}
    return null;
  };
})();
