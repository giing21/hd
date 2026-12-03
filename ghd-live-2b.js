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

  function getQuotaInfo(){
    var rem=8,max=8;
    try{
      var q=JSON.parse(localStorage.getItem("ghd_q14")||"null"),d=new Date(),td=d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();
      if(G.guard&&G.guard.cfg)max=G.guard.cfg.maxDay||8;
      if(q&&q.day===td)rem=Math.max(0,max-(q.count||0));
    }catch(e){}
    return{rem:rem,max:max};
  }

  L.reasonContext=function(q,h,v,name,isE){
    var last=L.mem.lastTopic||"",tc=L.getTimeCtx(isE);

    if(/^(baik|oke|ok|siap|sip|iya|ya|yup|noted|got it|alright|sure|mantap|thanks|makasih)(\s+(kak|min|admin|bro|bang|bos|ya|deh|dong|banget|bgt))?$/i.test(q)){
      return{topic:"ack",text:isE
        ?"You're welcome, "+name+"! 😊 I'm right here whenever you need help with video settings or rendering."
        :"Siap sama-sama, "+name+"! 😊 Kalau ada video lain yang mau dicek atau diaturkan setelannya, langsung chat di sini lagi ya."};
    }

    if(/\b(info\s+apa|ada\s+info|fitur\s+apa|bisa\s+apa|menu|layanan\s+apa|what\s+can\s+you|features)\b/i.test(q)){
      return{topic:"info_menu",text:isE
        ?"Here's what I can help you with on **AI HD Video Studio**, "+name+":\n• **Social Presets:** TikTok (Android/iPhone), WhatsApp HD, IG/FB Reels, YouTube 2K\n• **Live Diagnostics:** Device Tier & GPU check, 1-second video analysis & ETA\n• **Troubleshooting:** Audio mute, 90/60 FPS rules, smaller file size, anti-glitter FXAA\n• **Hybrid AI & Custom Rules:** Ask anything freely or teach me custom replies!"
        :"Ini beberapa hal yang bisa saya bantu di **AI HD Video Studio**, "+name+" 😊\n• **Preset Sosmed Anti-Burik:** TikTok (Android/iPhone), Facebook Reels, WhatsApp HD, IG Reels, hingga Master 2K\n• **Diagnosa Real-Time:** Cek spek HP/GPU, bedah resolusi & estimasi waktu render video Anda\n• **Solusi Teknis:** Alasan 90 FPS turun ke 60 FPS di medsos, suara hilang, ukuran file, hingga FXAA anti-glitter\n• **Hybrid AI & Ajaran Lokal:** Tanya bebas atau ajari saya balasan khusus!"};
    }

    if(/\b(jam\s+berapa|sekarang\s+jam|pukul\s+berapa|hari\s+apa|tanggal\s+berapa|what\s+time|what\s+day|today\s+date)\b/i.test(q)){
      return{topic:"time",text:isE
        ?"It's currently **"+tc.timeStr+"** ("+tc.day+", "+tc.dateStr+"), "+name+"! "+tc.greet+" 😊 Anything I can help with for your video?"
        :"Sekarang pukul **"+tc.timeStr+"** ("+tc.day+", "+tc.dateStr+"), "+name+"! "+tc.greet+" 😊 Ada video yang ingin ditingkatkan kualitasnya?"};
    }

    if(/\b(berapa\s+kali|batas\s+upload|batas\s+render|kuota\s+harian|maksimal\s+upload|maksimal\s+render|limit\s+upload|daily\s+limit|how\s+many\s+times)\b/i.test(q)){
      var qi=getQuotaInfo();
      return{topic:"limit_quota",text:isE
        ?"Current limits per device, "+name+":\n• **Daily quota:** **"+qi.max+" renders/day** (your remaining quota today: **"+qi.rem+"/"+qi.max+"**)\n• **Max file size:** **150 MB** per video\n• **Max duration:** **3 minutes** (resets automatically every midnight)."
        :"Ini batas penggunaan per perangkat saat ini, "+name+" 😊\n• **Kuota harian:** **"+qi.max+" kali render/hari** (sisa kuota Anda hari ini: **"+qi.rem+"/"+qi.max+"**)\n• **Ukuran file maks:** **150 MB** per video\n• **Durasi maks:** **3 menit** (kuota otomatis reset setiap ganti hari)."};
    }

    if(/\b(90\s*fps|120\s*fps|90fps|120fps)\b/i.test(q)){
      var askWhy=/\b(kenapa|turun|jadi\s+60|kok\s+60|medsos|sosmed|tiktok|reels|facebook|wa|whatsapp|bekerja|work|why|drop)\b/i.test(q);
      if(askWhy){
        return{topic:"fps90_explain",text:isE
          ?"Great technical catch, "+name+"! Even if your phone supports **90/120 FPS**, **all major social media platforms (TikTok, IG/FB Reels, WhatsApp, YouTube) cap playback at 60 FPS**—so uploading 90 FPS triggers harsh server re-encoding.\n• That's why **Enhanced Method** intentionally locks **60 FPS** for social media so your video stays razor-sharp.\n• Want true **90 FPS** for your local gallery/player? Switch to **Full Master / Native** + **90 FPS** (just say *\"set 90fps native\"* and I'll apply it!)."
          :"Pertanyaan teknis yang tepat banget, "+name+"! Meskipun HP Anda mendukung **90/120 FPS**, **seluruh medsos (TikTok, IG/FB Reels, WhatsApp, YouTube) membatasi pemutaran di maksimal 60 FPS**.\n• Kalau dipaksa upload 90 FPS ke medsos, server mereka akan melakukan kompresi ulang berat yang justru bikin video buram/patah.\n• Itulah alasan **Enhanced Method** otomatis menurunkan & mengunci ke **60 FPS** agar hasil di medsos tetap mulus maksimal.\n• Jika Anda ingin output murni **90 FPS** khusus simpan di galeri lokal, ganti ke **Full Master / Native** + **90 FPS** (ketik saja *\"aktifkan 90fps native\"* kalau mau saya pasangkan!)."};
      }
      var ok90=L.applyQuick("fps90");
      return{topic:"fps90_set",text:(isE
        ?"Activated **Full Master / Native + 90 FPS** for local high-refresh playback, "+name+"! *(Note: for TikTok/Reels/FB uploads, switch back to 60 FPS Enhanced so social servers don't crush it.)*"
        :"Siap "+name+"! Saya sudah aktifkan **Full Master / Native • 90 FPS** agar frame rate tinggi tidak dipotong ke 60 FPS. *(Catatan: mode 90 FPS ini khusus arsip/galeri HP 90Hz+; untuk upload medsos tetap disarankan 60 FPS Enhanced ya.)*")+L.lockNote(isE,ok90)};
    }

    if(/\b(facebook|fb\s+reels)\b/i.test(q)){
      var okFb=L.applyQuick("fb_reels");
      return{topic:"fb_reels",text:(isE
        ?"Yes, "+name+"! When you pick a video, our 1-second AI auto-scanner detects the source and pops up an automatic recommendation—and for **Facebook / FB Reels**, I've just activated the ideal preset for you now:\n• **1080p 60 FPS • Enhanced Method (BT.709 • GOP 2s • FastStart)**\n• *iPhone-only lock* **OFF** for crisp Facebook bitrate. Just upload your video and press **Start HD Render**!"
        :"**Ya, otomatis**, "+name+"! Begitu Anda memilih video di Langkah 1, AI Review 1 detik akan otomatis menyarankan mode terbaik—dan khusus untuk **upload ke Facebook / FB Reels**, sekarang juga sudah saya pasangkan setelan idealnya:\n• **Reels / TikTok / Shorts (1080p 60 FPS • Auto HD)**\n• **Enhanced Method (BT.709 • GOP 2 detik • FastStart)** agar tidak burik di server Facebook\n• Centang *Khusus TikTok iPhone* saya biarkan **mati**. Silakan langsung pilih video & tekan **Mulai Render HD** ya!")+L.lockNote(isE,okFb)};
    }

    var hasSocial=/\b(tiktok|reels|instagram|shorts|fyp)\b/i.test(q);
    var askAnd=/\b(android|samsung|xiaomi|oppo|vivo|realme|infinix|poco)\b/i.test(q);
    var askIos=/\b(iphone|ios|apple|ipad)\b/i.test(q);
    if(hasSocial||((askAnd||askIos)&&/tiktok/.test(last))){
      if(askAnd&&!askIos){
        var okA=L.applyQuick("tiktok_and");
        return{topic:"tiktok_and",text:(isE
          ?"Yes, "+name+"! Uploading to **TikTok from Android** works great—you don't need the iPhone-only lock. I switched you to **Reels / TikTok / Shorts (1080p 60 FPS • Enhanced Method • BT.709)** with *iPhone Compatibility* **OFF**."
          :"**Bisa banget**, "+name+"! Untuk upload **TikTok dari Android**, Anda tidak perlu mencentang mode khusus iPhone. Saya sudah aturkan setelan terbaik khusus Android:\n• Preset **Reels / TikTok / Shorts (1080p 60 FPS • Auto HD)**\n• **Enhanced Method (BT.709 • GOP 2s • FastStart)**\n• Opsi *Khusus TikTok iPhone* saya **nonaktifkan** agar bitrate & rasio layar Android maksimal.")+L.lockNote(isE,okA)};
      }
      if(askIos&&!askAnd){
        var okI=L.applyQuick("ios");
        return{topic:"tiktok_ios",text:(isE
          ?"Got it, "+name+"! For **TikTok on iPhone (iOS)**, I enabled **iPhone TikTok Compatibility** (H.264 High@L4.2, max 1920px, 60 FPS CFR, 13M VBR, BT.709)."
          :"Siap "+name+"! Khusus upload **TikTok dari iPhone (iOS)**, saya aktifkan **Khusus Kompatibilitas TikTok iPhone**:\n• Kunci **H.264 High@L4.2 • BT.709 • FastStart**\n• Sisi panjang maks **1920px • 60 FPS konstan • 13M VBR** agar lolos kompresi TikTok iOS tanpa pecah.")+L.lockNote(isE,okI)};
      }
      if(askAnd&&askIos){
        return{topic:"tiktok_cmp",text:isE
          ?"Difference, "+name+":\n• **Android:** Use **Enhanced Method (1080p 60 FPS)** with *TikTok iPhone* **OFF**.\n• **iPhone (iOS):** Turn **ON** *TikTok iPhone Compatibility* (H.264 High@L4.2, max 1920px, 13M)."
          :"Ini bedanya, "+name+" 😊\n• **Upload dari Android:** Pakai **Enhanced Method (1080p 60 FPS Auto)** dengan centang *TikTok iPhone* **MATI**.\n• **Upload dari iPhone (iOS):** **Centang** *Khusus TikTok iPhone* agar terkunci di H.264 High@L4.2 maks 1920px & 13M VBR."};
      }
      if(h.isIOS){
        var okAI=L.applyQuick("ios");
        return{topic:"tiktok_ios",text:(isE
          ?"Since you're on **"+h.form+"**, I activated **TikTok iPhone (iOS) Mode** (H.264 High@L4.2, max 1920px, 60 FPS, 13M VBR, BT.709)."
          :"Karena perangkat Anda terdeteksi **"+h.form+"**, saya aktifkan mode **TikTok iPhone (iOS)** (H.264 High@L4.2, maks 1920px, 60 FPS, 13M VBR, BT.709).")+L.lockNote(isE,okAI)};
      }
      var okAA=L.applyQuick("tiktok_and");
      return{topic:"tiktok_and",text:(isE
        ?"Since you're on **"+h.form+"**, I set **TikTok / Reels 1080p 60 FPS (Enhanced Method • BT.709 • FastStart)** with *iPhone lock* **OFF**. *(Say 'TikTok iPhone' if posting from iOS!)*"
        :"Karena perangkat Anda terdeteksi **"+h.form+"**, saya sudah aktifkan setelan paling pas untuk **TikTok / Reels dari "+h.form+"**:\n• **1080p 60 FPS • Enhanced Method (BT.709 • GOP 2s • FastStart)**\n• Mode khusus iPhone dibiarkan **mati** agar bitrate lebih tajam.\n*(Tips: kalau mau diupload lewat iPhone, bilang saja \"TikTok iPhone\" ya!)*")+L.lockNote(isE,okAA)};
    }

    if(/\b(beda|bedanya|perbedaan|pilih mana|bagus mana|compare|difference|vs)\b/i.test(q)&&/\b(enhanced|native|master|hdr|vbr|cbr|metode|method)\b/i.test(q)){
      return{topic:"method_cmp",text:isE
        ?"Quick comparison, "+name+":\n• **Enhanced Method:** Best for WA/TikTok/Reels/FB (BT.709, GOP 2s, FastStart).\n• **Full Master / Native:** Zero cap—100% follows 1080p/2K & 90FPS (YouTube/archive).\n• **HDR10+ Look:** Wide dynamic contrast + ACES Tone-Map.\n• **VBR vs CBR:** Keep **CBR Off (VBR)** for sharper motion."
        :"Ini perbandingan singkatnya, "+name+" 😊\n• **Enhanced Method:** Paling aman untuk medsos (TikTok, FB/IG Reels, WA) karena mengunci BT.709, GOP 2s, 60 FPS & FastStart.\n• **Full Master / Native:** Tanpa batas—100% ikut resolusi 1080p/2K & 90 FPS penuh (YouTube/galeri).\n• **HD Kualitas Tinggi (HDR10+):** Tambah rentang warna hidup + ACES Tone-Map.\n• **VBR vs CBR:** Biarkan **CBR Mati (VBR)** agar adegan cepat lebih tajam."};
    }

    if(/^(terus|lalu|lanjut|maksudnya|jelaskan lagi|detailnya|tips lain|ada lagi|what else|more|why|kenapa)\b/i.test(q)&&last){
      var mp={
        tiktok_and:"Tips tambahan TikTok Android: aktifkan **Upload HD** di aplikasi TikTok sebelum posting, dan nyalakan **FXAA Anti-Aliasing** jika videonya rekaman game.",
        fb_reels:"Tips tambahan Facebook Reels: aktifkan opsi **Upload HD** di pengaturan Media aplikasi Facebook dan pastikan durasi klip di bawah 90 detik agar tidak diturunkan ke 720p.",
        fps90_explain:"Ringkasnya: medsos memotong 90 FPS ke 60 FPS secara paksa di server mereka. Render 60 FPS lokal dari sini jauh lebih bersih daripada dipotong kasar oleh server medsos. Kalau tetap butuh 90 FPS untuk galeri HP, ketik saja *\"aktifkan 90fps native\"*.",
        tiktok_ios:"Tips tambahan TikTok iPhone: simpan MP4 ke Foto (Photos) dan aktifkan **Allow High-Quality Uploads** saat posting di TikTok iOS.",
        wa_hd:"Tips tambahan WhatsApp: kirim lewat **Status** atau **Dokumen** untuk nol kompresi.",
        speed_lag:"Tips tambahan kecepatan: tutup tab lain agar RAM lega, biarkan layar menyala, dan pakai **1080p 60 FPS** dibanding 2K."
      };
      if(mp[last])return{topic:last+"_more",text:isE?"Extra tip for **"+last+"**: keep the screen awake, enable HD uploads inside your social app, and try **GPU Preview Slider** first!":mp[last]};
    }
    return null;
  };
})();
