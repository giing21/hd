(function(){
  "use strict";
  if(!/\/hd-tools/i.test(location.pathname))return;
  var G=window.GiingHD;if(!G||!G.liveAI)return;
  var L=G.liveAI;

  L.parseTeach=function(raw){
    var s=(raw||"").trim(),m;
    m=s.match(/^(?:tolong\s+|coba\s+)?(?:jawab|balas|katakan|bilang)\s+["']?(.+?)["']?\s+(?:kalau|kalo|kl|jika|bila|saat|pas)\s+(?:(?:saya|aku|gue|gw|orang|pengunjung|visitor|ada\s+yang)\s+)?(?:ucap(?:kan)?|bilang|ketik|tanya|kirim|chat|sebut|ngomong)\s+["']?(.+?)["']?[.!?]*$/i);
    if(m)return{type:"rule",trig:m[2].trim(),ans:m[1].trim()};
    m=s.match(/^(?:kalau|kalo|kl|jika|bila|saat|pas)\s+(?:(?:saya|aku|gue|gw|orang|pengunjung|visitor|ada\s+yang)\s+)?(?:ucap(?:kan)?|bilang|ketik|tanya|kirim|chat|sebut|ngomong)\s+["']?(.+?)["']?[\s,]+(?:maka\s+|kamu\s+|tolong\s+)?(?:jawab(?:nya)?|balas(?:nya)?|katakan|bilang)\s+["']?(.+?)["']?[.!?]*$/i);
    if(m)return{type:"rule",trig:m[1].trim(),ans:m[2].trim()};
    m=s.match(/^(?:please\s+)?(?:reply|answer|say)\s+["']?(.+?)["']?\s+(?:if|when)\s+(?:(?:i|someone|user|visitor)\s+)?(?:say|type|ask|send|write)\s+["']?(.+?)["']?[.!?]*$/i);
    if(m)return{type:"rule",trig:m[2].trim(),ans:m[1].trim()};
    m=s.match(/^(?:if|when)\s+(?:(?:i|someone|user|visitor)\s+)?(?:say|type|ask|send|write)\s+["']?(.+?)["']?[\s,]+(?:then\s+|please\s+)?(?:reply|answer|say)\s+["']?(.+?)["']?[.!?]*$/i);
    if(m)return{type:"rule",trig:m[1].trim(),ans:m[2].trim()};
    m=s.match(/^(?:ajari|ajarin|teach|set|latih|simpan)\s*:?\s*(.+?)\s*(?:=>|=|->)\s*(.+)$/i);
    if(m)return{type:"rule",trig:m[1].trim(),ans:m[2].trim()};
    m=s.match(/^(?:lupa(?:kan)?|hapus\s+aturan|forget)\s+["']?(.+?)["']?[.!?]*$/i);
    if(m)return{type:"forget",trig:m[1].trim()};
    m=s.match(/^(?:ingat(?:\s+ya|\s+baik\s+baik)?|catat|remember(?:\s+that)?)\s*[:,]?\s+(.{6,})$/i);
    if(m&&!/\b(apa\s+yang|riwayat|history|memori|memory)\b/i.test(s))return{type:"fact",text:m[1].trim()};
    return null;
  };

  L.lockNote=function(isE,applied){
    if(applied)return "";
    return isE?"\n\n*(Render is active; settings locked until finished.)*":"\n\n*(Karena render sedang berjalan, setelan saya kunci dulu sampai selesai ya!)*";
  };

  L.reasonContext=function(q,h,v,name,isE){
    var last=L.mem.lastTopic||"",tc=L.getTimeCtx(isE);
    if(/\b(jam\s+berapa|sekarang\s+jam|pukul\s+berapa|hari\s+apa|tanggal\s+berapa|what\s+time|what\s+day|today\s+date)\b/i.test(q)){
      return{topic:"time",text:isE
        ?"It's currently **"+tc.timeStr+"** ("+tc.day+", "+tc.dateStr+"), "+name+"! "+tc.greet+" 😊 Anything I can help with for your video?"
        :"Sekarang pukul **"+tc.timeStr+"** ("+tc.day+", "+tc.dateStr+"), "+name+"! "+tc.greet+" 😊 Ada video yang ingin ditingkatkan kualitasnya?"};
    }
    var hasSocial=/\b(tiktok|reels|instagram|shorts|fyp)\b/i.test(q);
    var askAnd=/\b(android|samsung|xiaomi|oppo|vivo|realme|infinix|poco)\b/i.test(q);
    var askIos=/\b(iphone|ios|apple|ipad)\b/i.test(q);
    if(hasSocial||((askAnd||askIos)&&/tiktok/.test(last))){
      if(askAnd&&!askIos){
        var okA=L.applyQuick("tiktok_and");
        return{topic:"tiktok_and",text:(isE
          ?"Yes, "+name+"! Uploading to **TikTok from Android** works great—you don't need the iPhone-only lock. I switched you to **Reels / TikTok / Shorts (1080p 60 FPS • Enhanced Method • BT.709)** with *iPhone Compatibility* **OFF** so Android keeps optimal bitrate & ultra-wide framing. Ready to render!"
          :"**Bisa banget**, "+name+"! Untuk upload **TikTok dari Android**, Anda tidak perlu mencentang mode khusus iPhone. Saya sudah aturkan setelan terbaik khusus Android:\n• Preset **Reels / TikTok / Shorts (1080p 60 FPS • Auto HD)**\n• **Enhanced Method (BT.709 • GOP 2s • FastStart)**\n• Opsi *Khusus TikTok iPhone* saya **nonaktifkan** agar bitrate & rasio layar Android tetap maksimal. Silakan langsung **Mulai Render HD** ya!")+L.lockNote(isE,okA)};
      }
      if(askIos&&!askAnd){
        var okI=L.applyQuick("ios");
        return{topic:"tiktok_ios",text:(isE
          ?"Got it, "+name+"! For **TikTok on iPhone (iOS)**, I enabled **iPhone TikTok Compatibility** (H.264 High@L4.2, max 1920px, 60 FPS CFR, 13M VBR, BT.709) so iOS uploads cleanly without blur."
          :"Siap "+name+"! Khusus upload **TikTok dari iPhone (iOS)**, saya aktifkan **Khusus Kompatibilitas TikTok iPhone**:\n• Kunci **H.264 High@L4.2 • BT.709 • FastStart**\n• Sisi panjang maks **1920px • 60 FPS konstan • 13M VBR** agar lolos kompresi TikTok iOS tanpa pecah.")+L.lockNote(isE,okI)};
      }
      if(askAnd&&askIos){
        return{topic:"tiktok_cmp",text:isE
          ?"Here's the difference, "+name+":\n• **Android:** Use **Enhanced Method (1080p 60 FPS Auto)** with *TikTok iPhone* **OFF** for fuller bitrate.\n• **iPhone (iOS):** Turn **ON** *TikTok iPhone Compatibility* to lock H.264 High@L4.2 & 1920px. Both stay sharp!"
          :"Ini bedanya, "+name+" 😊\n• **Upload dari Android:** Pakai **Enhanced Method (1080p 60 FPS Auto)** dengan centang *TikTok iPhone* **MATI** supaya bitrate lebih leluasa.\n• **Upload dari iPhone (iOS):** **Centang** *Khusus TikTok iPhone* agar terkunci di H.264 High@L4.2 maks 1920px & 13M VBR. Keduanya aman & jernih!"};
      }
      if(h.isIOS){
        var okAI=L.applyQuick("ios");
        return{topic:"tiktok_ios",text:(isE
          ?"Since you're on **"+h.form+"**, I activated **TikTok iPhone (iOS) Mode** (H.264 High@L4.2, max 1920px, 60 FPS, 13M VBR, BT.709). Say 'TikTok Android' anytime if uploading via Android!"
          :"Karena perangkat Anda terdeteksi **"+h.form+"**, saya aktifkan mode **TikTok iPhone (iOS)** (H.264 High@L4.2, maks 1920px, 60 FPS, 13M VBR, BT.709). Kalau mau upload lewat Android, bilang saja ya!")+L.lockNote(isE,okAI)};
      }
      var okAA=L.applyQuick("tiktok_and");
      return{topic:"tiktok_and",text:(isE
        ?"Since you're on **"+h.form+"**, I set **TikTok / Reels 1080p 60 FPS (Enhanced Method • BT.709 • FastStart)** with *iPhone lock* **OFF**. *(If transferring to an iPhone to post, just say 'TikTok iPhone'!)*"
        :"Karena perangkat Anda terdeteksi **"+h.form+"**, saya sudah aktifkan setelan paling pas untuk **TikTok / Reels dari "+h.form+"**:\n• **1080p 60 FPS • Enhanced Method (BT.709 • GOP 2s • FastStart)**\n• Mode khusus iPhone dibiarkan **mati** agar bitrate lebih tajam.\n*(Tips: kalau videonya mau dipindah & diupload lewat iPhone, cukup bilang \"TikTok iPhone\" ya!)*")+L.lockNote(isE,okAA)};
    }
    if(/\b(beda|bedanya|perbedaan|pilih mana|bagus mana|compare|difference|vs)\b/i.test(q)&&/\b(enhanced|native|master|hdr|vbr|cbr|metode|method)\b/i.test(q)){
      return{topic:"method_cmp",text:isE
        ?"Quick comparison, "+name+":\n• **Enhanced Method:** Best for WA/TikTok/Reels (BT.709, GOP 2s, FastStart).\n• **Full Master / Native:** Zero cap—100% follows 1080p/2K & full bitrate (YouTube/archive).\n• **HDR10+ Look:** Wide dynamic contrast + ACES Tone-Map.\n• **VBR vs CBR:** Keep **CBR Off (VBR)** for sharper motion."
        :"Ini perbandingan singkatnya, "+name+" 😊\n• **Enhanced Method:** Paling aman untuk sosmed (TikTok, Reels, WA) karena mengunci BT.709, GOP 2 detik & FastStart.\n• **Full Master / Native:** Tanpa batas—100% ikut resolusi 1080p/2K & bitrate penuh (YouTube/arsip).\n• **HD Kualitas Tinggi (HDR10+):** Tambah rentang warna hidup + ACES Tone-Map.\n• **VBR vs CBR:** Biarkan **CBR Mati (VBR)** agar adegan cepat lebih tajam."};
    }
    if(/^(terus|lalu|lanjut|maksudnya|jelaskan lagi|detailnya|tips lain|ada lagi|what else|more|why|kenapa)\b/i.test(q)&&last){
      var mp={
        tiktok_and:"Tips tambahan TikTok Android: aktifkan **Upload HD** di aplikasi TikTok sebelum posting, dan nyalakan **FXAA Anti-Aliasing** jika videonya rekaman game agar teks kecil tidak kerlip.",
        tiktok_ios:"Tips tambahan TikTok iPhone: simpan MP4 ke galeri Foto (Photos) dan aktifkan **Allow High-Quality Uploads** saat posting di TikTok iOS.",
        wa_hd:"Tips tambahan WhatsApp: kirim lewat **Status** atau **Dokumen** untuk nol kompresi, dan hindari mengedit ulang di editor bawaan WA.",
        speed_lag:"Tips tambahan kecepatan: tutup tab browser lain agar RAM lega, biarkan layar tetap menyala, dan gunakan **1080p 60 FPS** dibanding 2K."
      };
      if(mp[last])return{topic:last+"_more",text:isE?"Extra tip for **"+last+"**: keep the screen awake, enable HD uploads inside your social app, and try **GPU Preview Slider** first!":mp[last]};
    }
    return null;
  };
})();
             
