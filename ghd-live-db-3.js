(function(){
  "use strict";
  if(!/\/hd-tools/i.test(location.pathname))return;
  var G=window.GiingHD;if(!G||G._csDb3)return;G._csDb3=1;
  G.LIVE_CS_DB=(G.LIVE_CS_DB||[]).concat([
    {id:"fps_smooth",k:["60fps","fps","patah","mulus","smooth","halus","interpolasi","flow","optical","30fps","120fps","stutter","frame","naikkan fps"],act:"fps60",w:5,
      idT:"Siap {name}! Untuk mengubah video 30 FPS atau yang terasa *patah-patah* jadi mulus **60 FPS**, saya sudah kunci target ke **60 FPS + AI 60FPS / Optical Flow**. {etaNote}Tips: fitur ini bekerja paling mulus pada gerakan kamera sedang atau rekaman game.",
      enT:"Got it {name}! To turn 30 FPS or choppy clips into buttery **60 FPS**, I locked **60 FPS + AI 60FPS / Optical Flow**. {etaNote}Tip: works smoothest on moderate camera pans and gameplay."},
    {id:"stabilizer",k:["goyang","getar","shaky","stabilizer","stabil","gemetar","kamera goyang","anti goyang","crop"],act:"stab",w:5,
      idT:"Baik {name}, untuk meredam rekaman kamera HP yang goyang, saya sudah aktifkan **Stabilizer (CPU Worker: Auto)** secara otomatis. Sistem akan memotong pinggiran tipis (*micro-crop*) secara halus agar video tetap stabil tanpa menurunkan ketajaman.",
      enT:"Done {name}! I enabled **Stabilizer (CPU Worker: Auto)** to smooth shaky handheld footage using a subtle micro-crop while keeping sharpness intact."},
    {id:"size_compress",k:["bengkak","membesar","terlalu besar","ukuran besar","kompres","kecilkan","ringan","hemat","size besar","file besar","mb besar","compress","smaller","shrink"],act:"small",w:5,
      idT:"Wajar banget {name} 😊 Ukuran file meningkat saat render HD karena bitrate VBR dinaikkan agar detail 60 FPS tidak pecah. Jika Anda ingin **ukuran file lebih kecil & ringan**, saya sudah aturkan ke **720p/1080p hemat (3.5M–6.5M VBR)**. Hasil tetap bersih dengan ukuran jauh lebih ramping!",
      enT:"Totally normal {name} 😊 HD rendering raises VBR bitrate to keep 60 FPS crisp. To get a **smaller, lighter file**, I switched you to an efficient **6.5M VBR** profile—clean visuals at a much smaller size!"},
    {id:"preview_gpu",k:["preview","slider","banding","sebelum","sesudah","before","after","cek hasil","liat hasil","perbandingan"],w:4,
      idT:"Anda bisa melihat perbedaan tajamnya **sebelum render dimulai**, {name}! Setelah memilih video, ketuk tombol hijau **Preview GPU: Asli vs Hasil (Slider)** di bawah kotak info video lalu geser kiri-kanan untuk melihat efek filter, FXAA, dan HDR10+ secara real-time.",
      enT:"You can compare sharpness **before rendering**, {name}! After picking a video, tap the green **GPU Preview: Original vs Result (Slider)** button and drag left/right to inspect filters, FXAA, and HDR10+ live."},
    {id:"format_codec",k:["format","codec","mkv","webm","mov","avi","hevc","h265","h264","av1","10bit","mp4","bisa format","dukung format"],w:4,
      idT:"Studio ini mendukung input **MP4, MOV (iPhone), dan WebM** hingga 150 MB, lalu mengekspor output universal **MP4 (H.264 BT.709 FastStart + AAC)** yang bisa langsung diputar di semua HP Android, iPhone, WhatsApp, TikTok, dan PC. Untuk file **MKV/AVI**, silakan ubah kontainer ke MP4 dulu ya {name} 😊",
      enT:"We support **MP4, MOV (iPhone), and WebM** inputs up to 150 MB, exporting universal **MP4 (H.264 BT.709 FastStart + AAC)** compatible with Android, iPhone, WhatsApp, TikTok, and PC. Convert MKV/AVI to MP4 first {name} 😊"},
    {id:"lang_switch",k:["bahasa","inggris","indonesia","translate","terjemah","language","english","indo"],w:4,
      idT:"Untuk mengganti bahasa halaman antara **Indonesia** dan **English**, cukup ketuk tombol **ID • EN** di pojok kanan atas judul studio ya {name}. Seluruh menu, panduan, dan chat Live CS AI akan ikut menyesuaikan otomatis!",
      enT:"To switch between **English** and **Indonesian**, tap the **EN • ID** button at the top-right corner of the studio header, {name}. Every menu, guide, and Live CS chat switches automatically!"},
    {id:"rotate_aspect",k:["miring","kebalik","terbalik","rotasi","rotate","potrait","portrait","landscape","rasio","gepeng","terpotong"],w:4,
      idT:"Tenang {name}, jika video berasal dari kamera HP dengan tag rotasi vertikal/miring, mesin kami otomatis beralih ke jalur **Real-Time Decoder** agar orientasi gambar tetap tegak normal dan tidak gepeng. Hindari mengaktifkan Stabilizer jika tidak ingin ada pemotongan tepi.",
      enT:"No worries {name}! For rotated mobile recordings, our engine automatically uses the **Real-Time Decoder** path so orientation stays upright without stretching. Keep Stabilizer Off to avoid edge cropping."},
    {id:"platform_compat",k:["support","mendukung","bisa di","android","tablet","ipad","laptop","pc","windows","mac","komputer","chrome","edge","firefox"],w:3,
      idT:"Bisa banget {name}! Studio ini berjalan di **Android, iPhone/iPad, Windows, dan macOS** lewat browser modern (**Chrome, Safari, Edge, Brave**) tanpa instal aplikasi. Untuk hasil tercepat & paling stabil di HP, sangat disarankan memakai **Google Chrome** terbaru (dan **Safari** di iPhone).",
      enT:"Yes {name}! It runs on **Android, iPhone/iPad, Windows, and macOS** via modern browsers (**Chrome, Safari, Edge, Brave**) with no app install. Latest **Chrome** (Android/PC) or **Safari** (iOS) gives the fastest performance."}
  ]);
})();
