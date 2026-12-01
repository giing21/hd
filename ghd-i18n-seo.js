(function () {
  "use strict";
  var G = window.GiingHD;
  if (!G) return;

  var DATA = {
    en: {
      h2: "AI HD Video Studio — Free 60FPS Video Enhancer & Anti-Blur Tool",
      intro: "<strong>AI HD Video Studio (giing.mobie.in/hd-tools)</strong> is a browser-based video enhancement and transcoding studio powered by <strong>WebGPU</strong>, <strong>WebGL2</strong>, and <strong>Hardware WebCodecs</strong> directly on your device—100% free with zero app installation and zero video watermarks.",
      h3a: "7 Key Advantages Over Standard Video Compressors",
      list: [
        "<strong>100% Privacy & Zero Server Upload:</strong> Videos are processed directly on your phone or PC graphics chip (GPU). Files never leave your device, saving mobile data and keeping personal videos private.",
        "<strong>Anti-Blur for WhatsApp, Reels & iPhone TikTok:</strong> Uses <em>Enhanced Method</em> with locked <strong>BT.709</strong> color space, <strong>H.264 High@L4.2</strong> profile, 2-second keyframe intervals, and smart VBR bitrate so social platforms do not crush your video quality.",
        "<strong>Luma-Only RCAS & FXAA Anti-Glitter:</strong> Sharpens brightness details (<em>Luma</em>) with edge anti-aliasing (<em>FXAA</em>) and <em>dither debanding</em>, keeping game HUD text, jerseys, and dark stage scenes crisp without shimmer or halos.",
        "<strong>1-Second AI Scene Review & Real-Time Adaptation:</strong> Automatically scans brightness, edge density, and source app (AZ Screen Recorder, WhatsApp, TikTok, Instagram, CapCut, or Camera) to recommend optimal settings.",
        "<strong>AI Virtual RAM Swap (OPFS Disk-Offload):</strong> Spills rendered MP4 chunks from physical RAM to browser storage automatically, allowing phones with limited RAM to render large files up to <strong>150 MB</strong> (1080p to 2K 60FPS) without crashing.",
        "<strong>AAC Audio Pass-Through & Zero-RAM FastStart:</strong> Copies original audio tracks without quality loss and places the <em>FastStart</em> index at the front of the MP4 for instant playback without buffering.",
        "<strong>Battery-Saving Standby Mode (0% Idle):</strong> GPU pipelines and FPS monitors stay completely asleep while idle and activate only during rendering."
      ],
      h3b: "Frequently Asked Questions (FAQ)",
      faqs: [
        ["What are the best settings for uploading gaming or vlog videos to TikTok on iPhone?", "Select <strong>Enhanced Method</strong> and enable <strong>iPhone TikTok Compatibility Mode (iOS)</strong>. It locks the output to max 1920px at constant 60 FPS with H.264 High@L4.2 so videos stay smooth and sharp on iOS and Android."],
        ["How do I upload HD WhatsApp Status videos without blur?", "Choose the <strong>WhatsApp Status HD (1080p 30fps • 6.5M)</strong> preset and tap Start HD Render. The generated BT.709 MP4 matches WhatsApp compression thresholds."],
        ["Does it support 2K (1440p) rendering and preserve CapCut color grading?", "Yes. Choose <strong>Full Master / Native</strong> to render up to 1440p 60FPS at your chosen bitrate, or enable <strong>Preserve Original Editor Colors</strong> to keep CapCut, Alight Motion, and VN LUTs untouched."]
      ]
    },
    id: {
      h2: "AI HD Video Studio — Penjernih Video 60FPS & Anti-Burik Sosmed",
      intro: "<strong>AI HD Video Studio (giing.mobie.in/hd-tools)</strong> adalah alat pemrosesan dan transcode video berbasis browser generasi baru yang memanfaatkan <strong>WebGPU</strong>, <strong>WebGL2</strong>, dan <strong>Hardware WebCodecs</strong> langsung di perangkat Anda—gratis tanpa instal aplikasi tambahan dan tanpa tanda air (watermark) di dalam gambar video.",
      h3a: "7 Keunggulan Utama Dibanding Kompresor Video Biasa",
      list: [
        "<strong>100% Privasi & Tanpa Upload ke Server:</strong> Video diproses langsung oleh chip grafis (GPU) HP atau laptop Anda. File tidak pernah dikirim ke server eksternal sehingga hemat kuota internet dan aman untuk video pribadi.",
        "<strong>Anti-Burik WhatsApp, Reels & TikTok iPhone:</strong> Menggunakan <em>Enhanced Method</em> dengan penguncian standar warna <strong>BT.709</strong>, profil <strong>H.264 High@L4.2</strong>, interval keyframe 2 detik, dan bitrate VBR presisi agar server media sosial tidak merusak ketajaman video.",
        "<strong>Teknologi Luma-Only RCAS & FXAA Anti-Glitter:</strong> Penajaman difokuskan pada saluran pencahayaan (<em>Luma</em>) dengan peredam tepi bergerigi (<em>FXAA</em>) dan <em>dither debanding</em>, menghasilkan detail teks game, wajah, serta adegan panggung gelap yang bersih tanpa kerlipan glitter atau halo.",
        "<strong>AI Review 1 Detik & Adaptasi Adegan Real-Time:</strong> Begitu video dipilih, AI memindai pencahayaan, kepadatan detail, dan sumber aplikasi (perekam layar AZ, WhatsApp, TikTok, Instagram, CapCut, hingga kamera) untuk menyarankan setelan terbaik secara otomatis.",
        "<strong>AI Virtual RAM Swap (OPFS Disk-Offload):</strong> Memindahkan blok data render MP4 dari memori RAM fisik ke penyimpanan sementara browser secara otomatis, sehingga HP dengan RAM terbatas tetap stabil merender file besar hingga <strong>150 MB</strong> (1080p hingga 2K 60FPS) tanpa keluar paksa.",
        "<strong>Audio AAC Pass-Through & Zero-RAM FastStart:</strong> Trek audio asli disalin langsung tanpa penurunan kualitas suara, dan struktur file MP4 disusun dengan indeks <em>FastStart</em> di bagian awal agar video langsung diputar tanpa buffering saat dibagikan.",
        "<strong>Mode Standby Hemat Baterai (0% Idle):</strong> Mesin GPU dan pemantau FPS tidur sepenuhnya saat halaman diam dan hanya aktif penuh selama proses rendering berlangsung."
      ],
      h3b: "Pertanyaan yang Sering Diajukan (FAQ)",
      faqs: [
        ["Setelan apa yang paling bagus untuk upload video game atau vlog ke TikTok iPhone?", "Gunakan <strong>Enhanced Method</strong> dan centang opsi <strong>Khusus Kompatibilitas TikTok iPhone (iOS)</strong>. Sistem akan mengunci resolusi maksimal 1920px pada 60 FPS konstan dengan profil H.264 High@L4.2 agar video tampil mulus dan tajam di perangkat iOS maupun Android."],
        ["Bagaimana cara membuat status WhatsApp HD tanpa pecah?", "Pilih preset <strong>WhatsApp Status HD (1080p 30fps • 6.5M)</strong> pada bagian Preset Platform, lalu ketuk Mulai Render HD. Format MP4 BT.709 yang dihasilkan sudah disesuaikan dengan ambang batas kompresi server WhatsApp."],
        ["Apakah mendukung pemrosesan 2K (1440p) dan mempertahankan warna editan CapCut?", "Ya. Pilih metode <strong>Full Master / Native</strong> untuk merender hingga 1440p 60FPS sesuai bitrate pilihan Anda, atau aktifkan <strong>Jaga Warna Asli Editor</strong> agar LUT dan gradasi warna dari CapCut, Alight Motion, maupun VN tetap utuh 100%."]
      ]
    }
  };

  G.renderSeoLang = function (lang) {
    var box = document.getElementById("ghd_seo_article") || document.querySelector(".ghd-seo-wrap, .ghd-seo-sec");
    if (!box) return;
    var d = DATA[lang === "en" ? "en" : "id"];
    var liHtml = d.list.map(function (t) { return "<li>" + t + "</li>"; }).join("");
    var faqHtml = d.faqs.map(function (f, i) {
      return '<details class="ghd-faq-item"' + (i === 0 ? " open" : "") + "><summary>" + f[0] + "</summary><p>" + f[1] + "</p></details>";
    }).join("");
    box.innerHTML = "<h2>" + d.h2 + "</h2><p>" + d.intro + "</p><h3>" + d.h3a + '</h3><ul class="ghd-seo-list">' + liHtml + "</ul><h3>" + d.h3b + "</h3>" + faqHtml;
  };

  if (G.i18n) G.renderSeoLang(G.i18n.lang());
})();
