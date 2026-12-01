(function(){
  "use strict";
  var G=window.GiingHD;if(!G)return;
  G.decodeOffline=async function(file,meta,job,qMax,onFrame,onHdr){
    if(typeof MP4Box==="undefined"||typeof VideoDecoder==="undefined"||typeof EncodedVideoChunk==="undefined"||!G.decHelp)return false;
    if(!/mp4|quicktime|m4v/i.test(file.type+file.name))return false;
    var H=G.decHelp,mp4=MP4Box.createFile(),track=null,desc=null,ready=false,q=[],err=null,dec=0,hdrS=false,baseUs=null,lastOut=-1;
    mp4.onReady=function(info){
      if(!info||!info.videoTracks||!info.videoTracks.length)return;
      var tr=info.videoTracks[0];if(H.rot(mp4,tr,meta))return;desc=H.desc(mp4,tr.id);if(!desc)return;
      if(info.duration&&info.timescale&&meta){var rD=info.duration/info.timescale;if(rD>0.5&&(!meta.dur||Math.abs(meta.dur-rD)>1))meta.dur=rD;}
      if(H.hdr(mp4,tr)&&onHdr&&!hdrS){hdrS=true;onHdr();}
      track=tr;ready=true;
    };
    mp4.onSamples=function(id,u,smp){
      if(baseUs===null&&smp.length)for(var k=0;k<smp.length;k++){var c0=Math.round((smp[k].cts/(smp[k].timescale||90000))*1e6);if(baseUs===null||c0<baseUs)baseUs=c0;}
      for(var i=0;i<smp.length;i++){var s=smp[i],raw=Math.round((s.cts/(s.timescale||90000))*1e6);q.push(new EncodedVideoChunk({type:s.is_sync?"key":"delta",timestamp:Math.max(0,raw-(baseUs||0)),duration:Math.max(1,Math.round((s.duration/(s.timescale||90000))*1e6)),data:s.data}));}
      if(smp.length)try{mp4.releaseUsedSamples(id,smp[smp.length-1].number);}catch(e){}
    };
    var pr;try{pr=await H.probe(mp4,file,job,function(){return ready;});}catch(e){return false;}
    if(!ready||!track||!job.active)return false;
    var vDec=await H.openDec(track,desc,function(vf){try{if(!hdrS&&onHdr&&vf.colorSpace&&(vf.colorSpace.transfer==="pq"||vf.colorSpace.transfer==="hlg")){hdrS=true;onHdr();}if(job.active&&!err&&!job.abortOffline){var us=Math.max(lastOut+1,Math.round(vf.timestamp));lastOut=us;dec++;onFrame(vf,us/1e6);}}finally{vf.close();}},function(e){err=e;});
    if(!vDec)return false;
    job.vDec=vDec;mp4.setExtractionOptions(track.id,null,{nbSamples:36});mp4.start();
    var SL=4*1024*1024,feed=pr.fEnd;if(pr.jmp>1){var sk=mp4.seek(0,true);feed=(sk&&typeof sk.offset==="number")?sk.offset:0;}
    async function drain(){var n=0;while(q.length&&job.active&&!err&&!job.abortOffline){var w=0;while(job.active&&!err&&!job.abortOffline&&(vDec.decodeQueueSize>5||(job.vEnc&&job.vEnc.encodeQueueSize>=qMax))&&w<400){await new Promise(function(r){setTimeout(r,10);});w+=10;}if(!job.active||err||job.abortOffline)break;vDec.decode(q.shift());var cl=job.gov?job.gov.cool():null;if(cl)await cl;var y=G.boost?G.boost.yieldBudget():null;if(y)await y;else if(++n%8===0)await new Promise(function(r){setTimeout(r,4);});}}
    try{await drain();for(var p=feed;p<file.size&&job.active&&!err&&!job.abortOffline;p+=SL){var sAb=await file.slice(p,Math.min(p+SL,file.size)).arrayBuffer();sAb.fileStart=p;mp4.appendBuffer(sAb);sAb=null;await drain();}if(job.active&&!err&&!job.abortOffline){mp4.flush();await drain();await vDec.flush();}}catch(e){err=e;}
    try{if(vDec.state!=="closed")vDec.close();}catch(e){}job.vDec=null;q.length=0;
    if(job.abortOffline||(err&&dec===0))return false;if(err)throw err;return dec>0;
  };
})();
