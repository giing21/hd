(function(){
  "use strict";
  if(!/\/hd-tools/i.test(location.pathname))return;
  var G=window.GiingHD;if(!G)return;
  G.LIVE_CS_DB=(G.LIVE_CS_DB||[]).concat([
    {id:"greet",k:["halo","hai","hello","hi","pagi","siang","sore","malam","permisi","assalamualaikum","min","admin","cs","kak","bang","bro","bot"],w:2,
      idT:"Halo {name}! Selamat datang di **AI HD Video Studio** 😊 Saya asisten Customer Service lokal Anda. Ada kendala render atau butuh rekomendasi setelan terbaik untuk WhatsApp, TikTok, Reels, atau 2K? Silakan ceritakan ya, saya siap membantu dengan sabar.",
      enT:"Hello {name}! Welcome to **AI HD Video Studio** 😊 I'm your local Customer Service assistant. Need help with rendering or the best settings for WhatsApp, TikTok, Reels, or 2K? Just ask—I'm here to help!"},
    {id:"howto",k:["cara","pakai","guna","tutorial","langkah","step","mulai","bingung","pemula","how","use","guide","start"],w:4,
      idT:"Dengan senang hati {name}, ini panduan singkatnya:\n1. Ketuk kotak **Pilih Video dari Galeri** (maks 150 MB).\n2. Tunggu 1 detik hingga AI memindai adegan, lalu klik **Gunakan** pada saran AI.\n3. Tekan **Mulai Render HD** dan biarkan halaman terbuka sampai 100%, lalu unduh MP4 hasilnya. Kalau masih bingung di salah satu langkah, beri tahu saya ya!",
      enT:"Gladly {name}! Here is the quick guide:\n1. Tap **Select Video from Gallery** (max 150 MB).\n2. Wait 1s for the AI scene scan and click **Apply**.\n3. Press **Start HD Render**, keep the tab open until 100%, then download your FastStart MP4!"},
    {id:"free_priv",k:["gratis","bayar","biaya","harga","watermark","wm","aman","privasi","server","upload","simpan","bocor","free","price","safe","privacy","login","daftar"],w:4,
      idT:"Tenang ya {name} 😊 Layanan ini **100% gratis tanpa login** dan **tanpa watermark** di dalam gambar video. Seluruh proses render berjalan lokal langsung di GPU perangkat Anda—video pribadi Anda **tidak pernah dikirim ke server mana pun** sehingga privasi terjaga penuh dan hemat kuota.",
      enT:"Rest assured {name} 😊 This tool is **100% free, no login required**, and adds **zero video watermarks**. Everything renders locally on your device GPU—your videos are **never uploaded to external servers**."},
    {id:"tiktok_ios",k:["tiktok","iphone","ios","apple","fyp","burik di tiktok","pecah di tiktok","reels","ig","instagram","shorts","sosmed"],act:"ios",w:5,
      idT:"Baik {name}, agar video tidak pecah saat diunggah ke **TikTok iPhone / Reels / Shorts**, saya sudah mengaktifkan mode **TikTok iPhone (iOS)** secara otomatis:\n• Kunci codec **H.264 High@L4.2 BT.709**\n• Batas sisi panjang **1920px • 60 FPS konstan • 13M VBR • FastStart**\nSilakan langsung tekan **Mulai Render HD** ya!",
      enT:"Got it {name}! I've enabled **iPhone TikTok Compatibility** automatically:\n• Locked **H.264 High@L4.2 BT.709**\n• Max **1920px • 60 FPS CFR • 13M VBR • FastStart**. You're ready to hit **Start HD Render**!"},
    {id:"wa_hd",k:["wa","whatsapp","status","sw","story","stories","pecah di wa","burik di wa"],act:"wa",w:5,
      idT:"Siap {name}! Kompresi WhatsApp memang cukup ketat, jadi saya sudah pasangkan preset **WhatsApp Status HD (1080p 30fps • 6.5M VBR • BT.709)** supaya detail tetap tajam dan anti-burik. Jika ingin file lebih ringan lagi, Anda bisa pilih *WhatsApp Status Anti-Burik (720p)*.",
      enT:"All set {name}! I applied **WhatsApp Status HD (1080p 30fps • 6.5M VBR • BT.709)** so WhatsApp won't crush your video quality. For smaller size, you can also pick *WhatsApp Anti-Blur (720p)*."},
    {id:"blur_game",k:["buram","burik","glitter","kerlip","hud","game","hok","ml","pubg","ff","tajam","jernih","fxaa","rcas","blur","blurry","sharp","gaming","esports"],act:"game",w:4,
      idT:"Untuk video buram atau gameplay dengan teks HUD kecil, saya sudah bantu aktifkan profil **Game / Esports Crisp** + **FXAA Anti-Aliasing** agar tepi teks tajam tanpa efek *glitter*. Anda juga bisa cek bedanya lewat tombol **Preview GPU Slider** sebelum render ya {name}!",
      enT:"For blurry clips or gaming HUD text, I've enabled **Game / Esports Crisp** + **FXAA Anti-Aliasing** for crisp edges without shimmer. Try the **GPU Preview Slider** to compare before rendering!"},
    {id:"color_edit",k:["capcut","vn","alight","am","warna","pucat","gelap","hdr","dolby","lut","kontras","color","washed","dark"],act:"color",w:4,
      idT:"Paham {name} 😊 Agar grading CapCut/VN/AM **100% utuh**, saya sudah centangkan **Jaga Warna Asli Editor**. Jika video kamera HDR iPhone terlihat pucat, aktifkan **HDR10/HLG ACES Tone-Map**. Untuk adegan malam, profil **Dark HDR Clean** akan menghaluskan *banding* secara otomatis.",
      enT:"Understood {name} 😊 I enabled **Preserve Original Editor Colors** to keep CapCut/VN LUTs 100% intact. For washed-out HDR iPhone clips, turn on **HDR10/HLG ACES Tone-Map**."}
  ]);
})();
