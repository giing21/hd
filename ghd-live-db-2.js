(function(){
  "use strict";
  if(!/\/hd-tools/i.test(location.pathname))return;
  var G=window.GiingHD;if(!G||G._csDb2)return;G._csDb2=1;
  G.LIVE_CS_DB=(G.LIVE_CS_DB||[]).concat([
    {id:"speed_lag",k:["lama","lambat","lemot","lag","panas","berat","cepat","ngebut","kentang","crash","keluar","force close","fc","slow","fast","hot","laggy","freeze","overheat","ngelag"],act:"turbo",w:5,
      idT:"Mohon maaf bila proses terasa lama ya {name} 🙏 Saya sudah mengaktifkan **Mode Optimasi Perangkat (Tier {tier})**: Virtual RAM OPFS ON, resolusi **1080p 60 FPS Enhanced**, serta mematikan beban berat *Flow/Stabilizer* agar CPU & GPU lebih dingin dan ngebut. {etaNote}Pastikan layar HP tetap menyala selama render ya.",
      enT:"Apologies for the wait {name} 🙏 I've applied **Device Optimization (Tier {tier})**: Virtual RAM OPFS ON, **1080p 60 FPS Enhanced**, and disabled heavy Flow/Stabilizer for faster, cooler rendering. {etaNote}Keep the screen awake while rendering."},
    {id:"master2k",k:["2k","1440","4k","youtube","yt","master","mentah","native","ultra wide","ultrawide","maksimal","tertinggi","arsip"],act:"master2k",w:5,
      idT:"Siap {name}! Saya sudah aktifkan mode **Master 2K Native (1440p 60 FPS • 24 Mbps VBR)** + **Virtual RAM Swap** untuk kualitas arsip/YouTube maksimal tanpa pemotongan resolusi. Karena piksel 2K sangat besar, mohon bersabar menunggu hingga 100% ya ({tierNote}).",
      enT:"Done {name}! Switched to **Master 2K Native (1440p 60 FPS • 24 Mbps VBR)** + **Virtual RAM Swap** for maximum YouTube/archive clarity. Please allow extra time for 2K ({tierNote})."},
    {id:"audio_bug",k:["suara","audio","mute","bisu","hilang","sinkron","delay","telat","aac","sound","no audio","silent","gak ada suara","tidak ada suara"],w:5,
      idT:"Mohon maaf atas kendalanya {name} 🙏 Pastikan menu **Audio MP4** tidak disetel ke *Tanpa Audio*. Untuk file MP4/MOV, sistem menyalin trek **AAC asli (Pass-Through)** tanpa penurunan kualitas. Untuk format non-MP4 (MKV/WebM) >48 MB, browser membatasi dekode audio—solusinya cukup ekspor ke MP4 standar dulu ya.",
      enT:"Sorry about that {name} 🙏 Ensure **MP4 Audio** isn't set to *Mute*. For MP4/MOV files, we copy the original **AAC track (Pass-Through)** losslessly. For non-MP4 files over 48 MB, converting to MP4 first fixes browser audio limits."},
    {id:"limit_quota",k:["kuota","limit","batas","spam","mb","150","durasi","menit","tunggu","cooldown","quota","duration","wait","habis","kebesaran","melebihi"],w:4,
      idT:"Untuk menjaga stabilitas memori browser semua pengguna, batas saat ini adalah **maks 150 MB**, durasi **maks 3 menit**, dan kuota **8x render/hari** dengan jeda singkat. Jika file >150 MB, potong menjadi 2 klip pendek dulu agar jauh lebih cepat dan anti-crash ya {name} 😊",
      enT:"To keep browser memory stable, limits are **max 150 MB**, **max 3 minutes**, and **8 renders/day** with a short cooldown. Trimming files over 150 MB into two clips keeps rendering fast and crash-free {name} 😊"},
    {id:"err_stuck",k:["error","gagal","macet","stuck","berhenti","tidak bisa","gabisa","blank","download","unduh","safari","browser","fail","broken","nyangkut","mental","gagal simpan"],w:5,
      idT:"Mohon maaf atas ketidaknyamanannya {name} 🙏 Coba 3 langkah cepat ini:\n1. Pakai **Chrome / Safari / Edge terbaru** (bukan browser dalam aplikasi IG/FB/TikTok).\n2. Jangan tutup tab atau kunci layar saat render.\n3. Jika macet di 2K atau 6%, ketuk **Mode Cepat** di bawah. Jika masih kendala, tulis pesan errornya di sini ya!",
      enT:"Sorry for the trouble {name} 🙏 Try these 3 steps:\n1. Use latest **Chrome, Safari, or Edge** (not in-app browsers).\n2. Keep the tab open and screen awake.\n3. If 2K stalls, switch to **1080p Enhanced**. Paste any error message here if it persists!"},
    {id:"gemini_api",k:["gemini","api","key","cloud","aiza","kunci api"],w:4,
      idT:"Fitur **Kolaborasi AI Cloud (Gemini Vision)** bersifat **opsional**, {name}. Tanpa API Key pun, **AI Lokal + Live CS AI** tetap bekerja 100% penuh dan gratis. Jika memakai kunci pribadi, data hanya disimpan lokal di browser Anda.",
      enT:"**Cloud AI (Gemini Vision)** is completely **optional**, {name}. Without an API key, **Local AI + Live CS AI** still runs 100% free. Any key you add stays locally in your browser only."},
    {id:"thanks",k:["makasih","terima kasih","thanks","thank","tq","thx","mantap","keren","bagus","jos","oke","ok","siap","nice","good","awesome","helpful","mantul","sip","berhasil","sukses"],w:2,
      idT:"Sama-sama {name}! Senang sekali bisa membantu 😊 Selamat berkarya dengan video HD yang jernih! Kalau nanti butuh bantu cek video lain atau atur preset lagi, saya selalu stand-by di sini.",
      enT:"You're very welcome {name}! Happy to help 😊 Enjoy your crisp HD videos! Whenever you need help with another clip or preset, I'm always right here."}
  ]);
})();
