/* ============================================================
   PERKASA MARTIAL ARTS CLUB — Data & Interaksi
   ============================================================ */

/* ---------- Prestasi klub ---------- */
let prestasiClub = [
  { year:"2024", title:"Juara Umum Kejuaraan Nasional", desc:"12 medali emas dari 6 cabang yang dipertandingkan.", foto:"" },
  { year:"2023", title:"Best Club Award", desc:"Penghargaan klub terbaik kategori pembinaan atlet muda.", foto:"" },
  { year:"2022", title:"Perunggu ASEAN Games", desc:"Atlet kami meraih medali perunggu kelas 58 kg.", foto:"" },
  { year:"2021", title:"86 Medali Terkumpul", desc:"Total pencapaian sejak klub berdiri tahun 2009.", foto:"" },
  { year:"2018", title:"Juara Liga Bela Diri Jakarta", desc:"Dominasi di tiga kategori sekaligus.", foto:"" },
  { year:"2009", title:"PERKASA Berdiri", desc:"Awal perjalanan dengan 12 anggota pertama.", foto:"" }
];

/* ---------- Galeri foto prestasi & kejuaraan ---------- */
let galeriList = [
  { judul:"Juara Nasional Taekwondo 2024", keterangan:"Podium medali emas kejuaraan nasional.", foto:"" },
  { judul:"Aksi Muay Thai di Ring", keterangan:"Pertandingan antar klub yang penuh semangat.", foto:"" },
  { judul:"Kumite Karate Antar Klub", keterangan:"Teknik dan strategi dalam pertandingan.", foto:"" },
  { judul:"Latihan Bersama PERKASA", keterangan:"Suasana latihan harian di dojo.", foto:"" },
  { judul:"Medali & Trofi Prestasi", keterangan:"Hasil perjuangan ribuan jam latihan.", foto:"" },
  { judul:"Judo: Lemparan Memukau", keterangan:"Teknik bantingan dalam kompetisi.", foto:"" }
];

/* ---------- Konten tambahan ---------- */
let pengumumanList = [];
let konsultasiList = [];
let materiList = [];
let jadwalBayarList = [];
let pemasukanList = [];
let pengeluaranList = [];

/* ---------- Cabang bela diri (18 alamat unik) ---------- */
let cabangList = [
  {
    id:"taekwondo", nama:"Taekwondo", icon:"i-bolt", level:"Olimpiade", kategori:"Striking",
    singkat:"Tendangan cepat, teknik kaki akrobatik, dan disiplin khas Korea.",
    deskripsi:"Taekwondo adalah bela diri asal Korea yang terkenal dengan tendangan tinggi dan teknik kaki yang dinamis. Di PERKASA kamu dilatih dari dasar (kibon) hingga teknik kompetisi resmi WT dengan sistem sabuk yang jelas.",
    unggulan:"Juara Nasional Poomsae 2024",
    lokasi:[
      {nama:"TK Pusat Kebayoran",alamat:"Jl. Melati No. 88, Kebayoran Baru, Jakarta Selatan",keterangan:"Lantai 2, dekat MRT Blok M · parkir tersedia"},
      {nama:"TK Tebet",alamat:"Jl. Tebet Barat Raya No. 34, Tebet, Jakarta Selatan",keterangan:"Dekat Stasiun Tebet · 10 menit jalan kaki"},
      {nama:"TK Kemang",alamat:"Jl. Kemang Raya No. 12A, Mampang Prapatan, Jakarta Selatan",keterangan:"Dekat Kemang Village · parkir basement"}
    ],
    jadwal:"Senin – Sabtu · 07.00 & 18.00 WIB", biaya:"Rp 350.000 / bulan", umur:"5 – 40 tahun",
    pelatih:"Master Andi Wijaya", sabuk:"Sabuk Hitam Dan 6",
    stats:[{n:"320",l:"Anggota"},{n:"24",l:"Medali"},{n:"3",l:"Lokasi"}],
    profil:[
      "Berdiri sebagai cabang pertama PERKASA sejak 2009.",
      "Kurikulum resmi World Taekwondo (WT) dan KONI.",
      "Fasilitas: matras olimpiade, alat pelindung, area sparing.",
      "Tersedia kelas anak (5–12 tahun), remaja, dan dewasa."
    ],
    prestasi:[
      {year:"2024",title:"Juara Nasional Poomsae",event:"Kejuaraan Nasional WT Indonesia"},
      {year:"2023",title:"5 Emas & 3 Perunggu",event:"Open Taekwondo Jakarta"},
      {year:"2022",title:"Best Team Performance",event:"Liga Taekwondo DKI"}
    ],
    syarat:["Seragam taekwondo (dobok) — bisa disewa","Pelindung diri (head guard, body protector)","Surat keterangan sehat","Anak di bawah 12 tahun wajib didampingi wali"],
    tags:["Tendangan","Poomsae","Sparing","Anak & Dewasa"]
  },
  {
    id:"muaythai", nama:"Muay Thai", icon:"i-fist", level:"Seni 8 Sendi", kategori:"Striking",
    singkat:"Seni bela diri Thailand yang memakai tinju, tendangan, siku, dan lutut.",
    deskripsi:"Muay Thai atau 'seni dari delapan anggota tubuh' melatih seluruh bagian tubuh sebagai senjata. Latihan menekankan kekuatan, ketahanan, dan teknik clinch dengan tetap mengutamakan keselamatan.",
    unggulan:"Emas Kelas 67 kg 2024",
    lokasi:[
      {nama:"MT Casablanca",alamat:"Jl. Raya Casablanca No. 45, Setiabudi, Jakarta Selatan",keterangan:"Lantai 1, dekat Kota Kasablanka · akses transportasi umum"},
      {nama:"MT Kuningan",alamat:"Jl. Kuningan Mulya No. 21, Kuningan, Jakarta Selatan",keterangan:"Dekat Kuningan City · parkir luas"},
      {nama:"MT Tebet",alamat:"Jl. Tebet Timur Raya No. 9, Tebet, Jakarta Selatan",keterangan:"Dekat Tebet Eco Park · lingkungan tenang"}
    ],
    jadwal:"Senin – Jumat · 06.00, 16.00 & 20.00 WIB", biaya:"Rp 425.000 / bulan", umur:"15 – 45 tahun",
    pelatih:"Coach Rizky Pratama", sabuk:"Sertifikasi Pelatih & Atlet Muay Thai",
    stats:[{n:"270",l:"Anggota"},{n:"18",l:"Medali"},{n:"3",l:"Lokasi"}],
    profil:[
      "Kelas dibagi pemula, menengah, dan lanjutan (fight team).",
      "Fasilitas: ring, heavy bag, speed ball, area clinch.",
      "Pemanasan dan conditioning di setiap sesi.",
      "Pertandingan hanya untuk atlet yang lolos evaluasi pelatih."
    ],
    prestasi:[
      {year:"2024",title:"Juara Kelas 67 kg",event:"Thailand Boxing Championship"},
      {year:"2023",title:"Runner Up Tim",event:"Jakarta Muay Thai Open"},
      {year:"2021",title:"7 Medali",event:"Kejuaraan Muay Thai DKI"}
    ],
    syarat:["Hand wrap & sarung tinju 12–14 oz","Celana muay thai dan pelindung gigi","Surat keterangan sehat","Minimal 15 tahun untuk kelas sparring"],
    tags:["Siku & Lutut","Clinch","Conditioning","Fight Team"]
  },
  {
    id:"karate", nama:"Karate", icon:"i-hand", level:"Shotokan", kategori:"Striking",
    singkat:"Bela diri Jepang yang menggabungkan tangan, kaki, dan latihan katas.",
    deskripsi:"Karate mengajarkan pukulan, tendangan, dan form (kata) dengan gerakan presisi. PERKASA mengajarkan aliran Shotokan dengan pendekatan tradisional dan modern agar relevan untuk pertandingan maupun pertahanan diri.",
    unggulan:"Juara Kata Junior 2024",
    lokasi:[
      {nama:"KR Blok M",alamat:"Jl. Blok M Square No. 5, Kebayoran Baru, Jakarta Selatan",keterangan:"Dekat MRT Blok M · akses paling mudah"},
      {nama:"KR Cipete",alamat:"Jl. Cipete Raya No. 27, Cipete, Jakarta Selatan",keterangan:"Dekat MRT Cipete · area residential"},
      {nama:"KR Kemang Selatan",alamat:"Jl. Kemang Selatan VIII No. 3, Mampang Prapatan, Jakarta Selatan",keterangan:"Lingkungan tenang · parkir jalan"}
    ],
    jadwal:"Selasa – Sabtu · 08.00 & 17.30 WIB", biaya:"Rp 325.000 / bulan", umur:"6 – 50 tahun",
    pelatih:"Sensei Budi Santoso", sabuk:"Sabuk Hitam Dan 5",
    stats:[{n:"290",l:"Anggota"},{n:"21",l:"Medali"},{n:"3",l:"Lokasi"}],
    profil:[
      "Kurikulum Shotokan dari sabuk putih hingga hitam.",
      "Materi: kihon, kata, kumite, dan self-defense.",
      "Dojo lantai kayu standar dan fasilitas lengkap.",
      "Kelas keluarga: orang tua dan anak bisa latihan bersama."
    ],
    prestasi:[
      {year:"2024",title:"Juara Kata Junior",event:"Kejuaraan Karate Shotokan Indonesia"},
      {year:"2022",title:"3 Emas Kumite",event:"Open Karate Jakarta"},
      {year:"2020",title:"Tim Terbaik",event:"Festival Bela Diri Nusantara"}
    ],
    syarat:["Seragam karate (gi) — bisa disewa","Pelindung tangan & kaki untuk kumite","Surat keterangan sehat","Hormat pada sensei & sesama anggota"],
    tags:["Kata","Kumite","Self-Defense","Keluarga"]
  },
  {
    id:"judo", nama:"Judo", icon:"i-judo", level:"Jalan Lembut", kategori:"Grappling",
    singkat:"Bela diri Jepang yang fokus pada bantingan, kuncian, dan keseimbangan.",
    deskripsi:"Judo mengajarkan cara memanfaatkan kekuatan lawan untuk keuntungan sendiri. Latihan meliputi teknik lempar (nage-waza), kuncian (katame-waza), dan etika yang dijunjung tinggi di dojo.",
    unggulan:"Juara Kelas 60 kg 2023",
    lokasi:[
      {nama:"JD Tebet",alamat:"Jl. Tebet Barat Dalam No. 7, Tebet, Jakarta Selatan",keterangan:"Dekat Tebet Eco Park · 10 menit dari Stasiun Tebet"},
      {nama:"JD Kuningan",alamat:"Jl. Kuningan Barat No. 18, Setiabudi, Jakarta Selatan",keterangan:"Pusat perkantoran · parkir gedung tersedia"},
      {nama:"JD Fatmawati",alamat:"Jl. Fatmawati Raya No. 45, Cipete, Jakarta Selatan",keterangan:"Dekat MRT Fatmawati · parkir luas"}
    ],
    jadwal:"Senin, Rabu & Jumat · 16.30 & 19.00 WIB", biaya:"Rp 375.000 / bulan", umur:"8 – 45 tahun",
    pelatih:"Coach Daniel Kurnia", sabuk:"Sabuk Hitam Dan 4",
    stats:[{n:"210",l:"Anggota"},{n:"14",l:"Medali"},{n:"3",l:"Lokasi"}],
    profil:[
      "Fokus teknik bantingan dan kuncian dengan tetap aman.",
      "Matras tatami tebal dan area randori lapang.",
      "Kelas anak memakai teknik dasar tanpa kontak berlebihan.",
      "Penekanan kuat pada etika dan saling menghormati."
    ],
    prestasi:[
      {year:"2023",title:"Juara Kelas 60 kg",event:"Kejuaraan Judo DKI Jakarta"},
      {year:"2022",title:"Perunggu Beregu",event:"Open Judo Indonesia"},
      {year:"2019",title:"Best Technique Award",event:"Festival Judo Pemuda"}
    ],
    syarat:["Seragam judo (judogi) — bisa disewa","Kuku dipotong pendek untuk keamanan","Surat keterangan sehat","Tidak ada keluhan cedera punggung/sendi"],
    tags:["Bantingan","Kuncian","Etika","Keseimbangan"]
  },
  {
    id:"tinju", nama:"Tinju", icon:"i-glove", level:"Sweet Science", kategori:"Striking",
    singkat:"Olahraga tinju yang melatih kecepatan, footwork, dan pukulan presisi.",
    deskripsi:"Tinju membutuhkan kombinasi kecepatan, teknik, dan strategi. Latihan dibagi menjadi kelas teknik, conditioning, dan sparring terkontrol sesuai tingkat kemampuan.",
    unggulan:"Emas Kelas 57 kg 2024",
    lokasi:[
      {nama:"BX Kuningan",alamat:"Jl. Kuningan Barat No. 27, Setiabudi, Jakarta Selatan",keterangan:"Pusat perkantoran · parkir gedung tersedia"},
      {nama:"BX Satrio",alamat:"Jl. Prof. Dr. Satrio No. 12, Kuningan, Jakarta Selatan",keterangan:"Dekat pusat bisnis · akses MRT"},
      {nama:"BX Mampang",alamat:"Jl. Mampang Prapatan Raya No. 33, Mampang Prapatan, Jakarta Selatan",keterangan:"Dekat Kemang · parkir luas"}
    ],
    jadwal:"Senin – Sabtu · 05.30, 17.00 & 19.30 WIB", biaya:"Rp 400.000 / bulan", umur:"15 – 50 tahun",
    pelatih:"Coach Fajar Ramadhan", sabuk:"Sertifikasi Pelatih Tinju Nasional",
    stats:[{n:"240",l:"Anggota"},{n:"16",l:"Medali"},{n:"3",l:"Lokasi"}],
    profil:[
      "Pemula fokus pada stance, footwork, dan pukulan dasar.",
      "Fasilitas: ring, heavy bag, double end bag, speed ball.",
      "Sparring hanya dengan pengawasan pelatih bersertifikat.",
      "Program conditioning untuk stamina dan refleks."
    ],
    prestasi:[
      {year:"2024",title:"Emas Kelas 57 kg",event:"Kejuaraan Tinju Amatir DKI"},
      {year:"2023",title:"Best Boxer Award",event:"Jakarta Boxing Challenge"},
      {year:"2021",title:"4 Medali",event:"Open Amatir Nasional"}
    ],
    syarat:["Sarung tinju & hand wrap","Pelindung gigi dan headgear untuk sparring","Surat keterangan sehat","Minimal usia 15 tahun"],
    tags:["Footwork","Sparring","Stamina","Conditioning"]
  },
  {
    id:"wushu", nama:"Wushu", icon:"i-dragon", level:"Seni Tiongkok", kategori:"Seni Gerak",
    singkat:"Bela diri Tiongkok yang memadukan akrobasi, kung fu, dan senjata tradisional.",
    deskripsi:"Wushu modern memadukan gerakan akrobatik, kuda-kuda, dan teknik senjata tradisional menjadi pertunjukan memukau sekaligus pertarungan efektif. Kelas kami melatih taolu (form) dan sanda (tarung).",
    unggulan:"Emas Taolu Changquan 2024",
    lokasi:[
      {nama:"WS Fatmawati",alamat:"Jl. Fatmawati No. 66, Cipete, Jakarta Selatan",keterangan:"Lantai 1, dekat MRT Fatmawati · parkir luas"},
      {nama:"WS Cipete Utara",alamat:"Jl. Cipete Utara No. 15, Cipete, Jakarta Selatan",keterangan:"Area residential · akses dari MRT Cipete"},
      {nama:"WS Radio Dalam",alamat:"Jl. Radio Dalam No. 21, Kebayoran Baru, Jakarta Selatan",keterangan:"Dekat pusat kuliner · parkir tersedia"}
    ],
    jadwal:"Selasa & Kamis · 16.00 & 18.30, Sabtu · 09.00 WIB", biaya:"Rp 350.000 / bulan", umur:"7 – 35 tahun",
    pelatih:"Master Li Wei Chen", sabuk:"Sertifikasi Wushu Internasional",
    stats:[{n:"160",l:"Anggota"},{n:"12",l:"Medali"},{n:"3",l:"Lokasi"}],
    profil:[
      "Materi: taolu tangan kosong, senjata (dao, qiang), dan sanda.",
      "Fasilitas matras akrobatik dan peralatan senjata aman.",
      "Pertunjukan tahunan showcasing kemampuan anggota.",
      "Fleksibilitas dan kekuatan jadi fokus latihan dasar."
    ],
    prestasi:[
      {year:"2024",title:"Emas Taolu Changquan",event:"Kejuaraan Wushu Indonesia"},
      {year:"2023",title:"Best Performance",event:"Festival Seni Bela Diri Asia"},
      {year:"2022",title:"3 Medali Sanda",event:"Open Wushu Jakarta"}
    ],
    syarat:["Pakaian latihan wushu yang nyaman","Sepatu wushu (bisa dibeli di dojo)","Surat keterangan sehat","Fleksibilitas dasar tidak wajib — dilatih dari nol"],
    tags:["Taolu","Sanda","Akrobasi","Senjata"]
  }
];

/* ---------- Program latihan ---------- */
let programList = [
  {nama:"PERKASA Kids",umur:"5 – 12 tahun",icon:"i-star",desc:"Membangun dasar gerak, disiplin, dan kepercayaan diri sejak usia dini.",fitur:["Gerak dasar","Permainan motorik","Disiplin","Kelas kecil"]},
  {nama:"PERKASA Teens",umur:"13 – 17 tahun",icon:"i-bolt",desc:"Mengasah teknik, fokus, dan karakter melalui latihan yang terstruktur.",fitur:["Teknik dasar","Kondisi fisik","Character building","Kelas regu"]},
  {nama:"PERKASA Adult",umur:"18 tahun ke atas",icon:"i-users",desc:"Self-defense dan kebugaran dengan intensitas yang bisa disesuaikan.",fitur:["Self-defense","Kebugaran","Sparring aman","Fleksibel"]},
  {nama:"Women Defense",umur:"16 tahun ke atas",icon:"i-hand",desc:"Kelas khusus perempuan dengan fokus pada teknik pertahanan diri praktis.",fitur:["Anti-agresi","Teknik lepas","Situasi nyata","Session privat"]},
  {nama:"Fight Team",umur:"15 – 30 tahun",icon:"i-award",desc:"Persiapan kompetisi bagi anggota yang sudah lolos seleksi pelatih.",fitur:["Seleksi","Sparing intensif","Strategi pertandingan","Camp latihan"]},
  {nama:"Private Class",umur:"Semua usia",icon:"i-clock",desc:"Latihan satu-on-satu dengan pelatih sesuai tujuan dan jadwalmu.",fitur:["1-on-1","Jadwal fleksibel","Kurikulum personal","Semua cabang"]}
];

/* ---------- Tim pelatih ---------- */
let pelatihList = [
  {nama:"Master Andi Wijaya",role:"Pendiri & Head Coach Taekwondo",rank:"Sabuk Hitam Dan 6",exp:"25 tahun",quote:"Disiplin adalah pondasi yang tidak bisa ditawar."},
  {nama:"Coach Rizky Pratama",role:"Head Coach Muay Thai",rank:"Sertifikasi Kru Muay Thai",exp:"14 tahun",quote:"Ketahanan dibangun satu ronde demi satu ronde."},
  {nama:"Sensei Budi Santoso",role:"Head Coach Karate",rank:"Sabuk Hitam Dan 5",exp:"20 tahun",quote:"Kata yang sempurna lahir dari ribuan pengulangan."},
  {nama:"Coach Daniel Kurnia",role:"Head Coach Judo",rank:"Sabuk Hitam Dan 4",exp:"16 tahun",quote:"Judo mengajarkan menang tanpa harus memaksa."},
  {nama:"Coach Fajar Ramadhan",role:"Head Coach Tinju",rank:"Pelatih Tinju Nasional",exp:"12 tahun",quote:"Footwork yang baik menyelamatkan lebih dari pukulan keras."},
  {nama:"Master Li Wei Chen",role:"Head Coach Wushu",rank:"Sertifikasi Wushu Internasional",exp:"18 tahun",quote:"Gerak indah dan gerak kuat itu satu, bukan dua."}
];

/* ---------- Jadwal latihan ---------- */
let jadwalList = [
  {hari:"Senin",jam:"07.00",cabangId:"taekwondo",lokasi:"TK Pusat Kebayoran",level:"Pemula",pelatih:"Master Andi Wijaya"},
  {hari:"Senin",jam:"16.30",cabangId:"karate",lokasi:"KR Blok M",level:"Anak",pelatih:"Sensei Budi Santoso"},
  {hari:"Senin",jam:"18.00",cabangId:"muaythai",lokasi:"MT Casablanca",level:"Menengah",pelatih:"Coach Rizky Pratama"},
  {hari:"Senin",jam:"19.30",cabangId:"tinju",lokasi:"BX Satrio",level:"Dewasa",pelatih:"Coach Fajar Ramadhan"},
  {hari:"Selasa",jam:"08.00",cabangId:"wushu",lokasi:"WS Fatmawati",level:"Pemula",pelatih:"Master Li Wei Chen"},
  {hari:"Selasa",jam:"17.00",cabangId:"judo",lokasi:"JD Tebet",level:"Anak",pelatih:"Coach Daniel Kurnia"},
  {hari:"Selasa",jam:"18.30",cabangId:"taekwondo",lokasi:"TK Tebet",level:"Remaja",pelatih:"Master Andi Wijaya"},
  {hari:"Rabu",jam:"07.00",cabangId:"karate",lokasi:"KR Cipete",level:"Dewasa",pelatih:"Sensei Budi Santoso"},
  {hari:"Rabu",jam:"16.30",cabangId:"muaythai",lokasi:"MT Kuningan",level:"Pemula",pelatih:"Coach Rizky Pratama"},
  {hari:"Rabu",jam:"19.00",cabangId:"tinju",lokasi:"BX Kuningan",level:"Sparring",pelatih:"Coach Fajar Ramadhan"},
  {hari:"Kamis",jam:"08.00",cabangId:"judo",lokasi:"JD Fatmawati",level:"Pemula",pelatih:"Coach Daniel Kurnia"},
  {hari:"Kamis",jam:"17.30",cabangId:"wushu",lokasi:"WS Cipete Utara",level:"Menengah",pelatih:"Master Li Wei Chen"},
  {hari:"Kamis",jam:"18.30",cabangId:"taekwondo",lokasi:"TK Kemang",level:"Dewasa",pelatih:"Master Andi Wijaya"},
  {hari:"Jumat",jam:"07.00",cabangId:"muaythai",lokasi:"MT Casablanca",level:"Fight Team",pelatih:"Coach Rizky Pratama"},
  {hari:"Jumat",jam:"16.30",cabangId:"karate",lokasi:"KR Kemang Selatan",level:"Anak",pelatih:"Sensei Budi Santoso"},
  {hari:"Jumat",jam:"19.00",cabangId:"judo",lokasi:"JD Kuningan",level:"Dewasa",pelatih:"Coach Daniel Kurnia"},
  {hari:"Sabtu",jam:"09.00",cabangId:"wushu",lokasi:"WS Radio Dalam",level:"Keluarga",pelatih:"Master Li Wei Chen"},
  {hari:"Sabtu",jam:"10.30",cabangId:"tinju",lokasi:"BX Mampang",level:"Pemula",pelatih:"Coach Fajar Ramadhan"},
  {hari:"Sabtu",jam:"14.00",cabangId:"taekwondo",lokasi:"TK Pusat Kebayoran",level:"Uji Sabuk",pelatih:"Master Andi Wijaya"},
  {hari:"Sabtu",jam:"16.00",cabangId:"muaythai",lokasi:"MT Tebet",level:"Pemula",pelatih:"Coach Rizky Pratama"}
];

/* ---------- Testimoni ---------- */
let testimoniList = [
  {nama:"Raka Pratama",peran:"Anggota Taekwondo · 2 tahun",teks:"Awalnya malu karena tidak bisa tendang tinggi. Sekarang saya bisa poomsae lengkap dan lebih percaya diri di sekolah.",rating:5},
  {nama:"Dinda Aulia",peran:"Anggota Women Defense · 1 tahun",teks:"Kelasnya aman dan nyaman. Pelatih sabar banget, dan saya jadi lebih waspada serta tenang menghadapi situasi.",rating:5},
  {nama:"Bagas Wicaksono",peran:"Anggota Muay Thai · 3 tahun",teks:"Latihannya berat tapi menyenangkan. Staminanya naik drastis, dan saya sudah ikut dua kali pertandingan.",rating:5},
  {nama:"Ibu Sartono",peran:"Orang tua anggota Karate",teks:"Anak saya yang dulu pemalu sekarang berani menyapa dan lebih disiplin di rumah. Terima kasih sensei!",rating:5},
  {nama:"Fajar Nugroho",peran:"Anggota Judo · 4 tahun",teks:"Banyak belajar tentang kontrol dan hormat. Judo di sini tidak cuma soal bantingan, tapi juga karakter.",rating:5},
  {nama:"Michelle Tan",peran:"Anggota Wushu · 2 tahun",teks:"Gerak akrobatiknya menantang tapi pelatihnya Detail banget. Pertunjukan tahunan selalu jadi momen favorit.",rating:5}
];

/* ---------- Agenda ---------- */
let agendaList = [
  {tgl:"12",bln:"JAN",judul:"Uji Sabuk Akbar Taekwondo",desc:"Ujian kenaikan sabuk untuk semua tingkatan, terbuka untuk umum.",jenis:"Ujian",lokasi:"TK Pusat Kebayoran"},
  {tgl:"08",bln:"FEB",judul:"Open Sparring Muay Thai",desc:"Sparing santai antar anggota dan klub undangan. Pendaftaran gratis.",jenis:"Event",lokasi:"MT Casablanca"},
  {tgl:"15",bln:"MAR",judul:"Workshop Self-Defense",desc:"Sesi praktis pertahanan diri untuk perempuan dan remaja.",jenis:"Workshop",lokasi:"KR Blok M"},
  {tgl:"20",bln:"APR",judul:"Pertunjukan Wushu Nusantara",desc:"Showcase taolu, senjata, dan sanda dari seluruh cabang PERKASA.",jenis:"Pertunjukan",lokasi:"WS Fatmawati"}
];

/* ---------- FAQ ---------- */
let faqList = [
  {q:"Apakah bisa mencoba kelas sebelum mendaftar?",a:"Bisa. Setiap calon anggota mendapat satu kelas percobaan gratis. Pilih bela diri dan lokasi pada form pendaftaran, lalu tim kami akan menjadwalkan sesi percobaanmu."},
  {q:"Berapa usia minimal untuk bergabung?",a:"Kami menerima anggota mulai usia 5 tahun untuk kelas anak. Tiap cabang punya rentang usia berbeda; informasi lengkap tersedia di detail cabang."},
  {q:"Apakah harus punya perlengkapan sendiri?",a:"Untuk kelas percobaan, perlengkapan bisa disewa dari dojo. Setelah resmi bergabung, seragam dan alat pelindung dapat dibeli melalui klub dengan harga anggota."},
  {q:"Berapa biaya latihan per bulan?",a:"Biaya berkisar Rp 325.000–Rp 425.000 per bulan tergantung cabang. Detail biaya tiap cabang terlihat pada kartu dan halaman detail."},
  {q:"Apakah tersedia kelas untuk dewasa pemula?",a:"Tentu. Sebagian besar anggota dewasa kami adalah pemula saat pertama kali bergabung. Pelatih akan menyesuaikan materi dengan kemampuanmu."},
  {q:"Di mana lokasi latihan PERKASA?",a:"Kami memiliki 18 lokasi di Jakarta Selatan. Saat memilih bela diri pada form, semua alamat cabang tersebut langsung ditampilkan untuk dipilih."}
];

/* ============================================================
   RENDER
   ============================================================ */
const $ = id => document.getElementById(id);
const esc = v => String(v ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
const icon = id => `<svg><use href="#${id}"></use></svg>`;

function applySiteMeta(profile) {
  const P = profile || {};
  const origin = location.origin;
  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) canonical.href = origin + "/";
  let ogUrl = document.querySelector('meta[property="og:url"]');
  if (!ogUrl) {
    ogUrl = document.createElement("meta");
    ogUrl.setAttribute("property", "og:url");
    document.head.appendChild(ogUrl);
  }
  ogUrl.content = origin + "/";
  const ogImage = document.querySelector('meta[property="og:image"]');
  if (ogImage) ogImage.content = origin + "/logo-perkasa.png";

  const ld = document.querySelector('script[type="application/ld+json"]');
  if (ld) {
    try {
      const data = JSON.parse(ld.textContent);
      data.url = origin + "/";
      data.image = origin + "/logo-perkasa.png";
      if (P.whatsapp) data.telephone = "+" + String(P.whatsapp).replace(/\D/g, "");
      if (P.email) data.email = P.email;
      if (P.address) {
        data.address = data.address || {};
        data.address.streetAddress = P.address;
      }
      ld.textContent = JSON.stringify(data, null, 2);
    } catch (_) {}
  }

  const wa = $("waFloat");
  if (wa) {
    let phone = String(P.whatsapp || "081234567890").replace(/\D/g, "");
    if (phone.startsWith("0")) phone = "62" + phone.slice(1);
    const text = encodeURIComponent(`Halo PERKASA, saya ingin tahu tentang pendaftaran`);
    wa.href = `https://wa.me/${phone}?text=${text}`;
  }
}

function track(event, path) {
  try {
    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event, path: path || location.hash || "/", website: "" }),
    }).catch(() => {});
  } catch (_) {}
}

function renderPrestasi(){
  $("prestasiGrid").innerHTML = prestasiClub.map(p => `
    <article class="prestasi-card reveal">
      ${p.foto ? `<div class="prestasi-photo"><img src="${esc(p.foto)}" alt="${esc(p.title)}" loading="lazy"></div>` : `<div class="prestasi-icon">${icon("i-award")}</div>`}
      <div class="prestasi-year">${p.year}</div>
      <h3>${p.title}</h3><p>${p.desc}</p>
    </article>`).join("");
}

let activeGaleri = "Semua";
function renderGaleriFilter(){
  const tabs = $("galeriFilter");
  if (!tabs) return;
  const jenis = ["Semua", "Prestasi", "Pelatihan"];
  tabs.innerHTML = jenis.map(j => `<button class="filter-chip ${j===activeGaleri?"active":""}" data-jenis="${j}">${j}</button>`).join("");
  tabs.querySelectorAll(".filter-chip").forEach(btn => btn.addEventListener("click", () => {
    activeGaleri = btn.dataset.jenis;
    renderGaleriFilter(); renderGaleri();
  }));
}
function renderGaleri(){
  const grid = $("galeriGrid");
  if (!grid) return;
  const list = galeriList.filter(g => g.foto && (activeGaleri === "Semua" || g.jenis === activeGaleri));
  const section = $("galeri");
  if (section) section.classList.toggle("galeri-empty", list.length === 0);
  grid.innerHTML = list.map(g => `
    <article class="galeri-card reveal" data-foto="${esc(g.foto)}" data-judul="${esc(g.judul)}">
      <div class="galeri-media">
        <img src="${esc(g.foto)}" alt="${esc(g.judul)}" loading="lazy">
        <span class="galeri-badge">${icon("i-award")} ${esc(g.jenis || "Prestasi")}</span>
      </div>
      <div class="galeri-caption"><h3>${esc(g.judul)}</h3><p>${esc(g.keterangan)}</p></div>
    </article>`).join("");
  grid.querySelectorAll("[data-foto]").forEach(card => card.addEventListener("click", () => {
    $("lightboxImg").src = card.dataset.foto;
    $("lightboxImg").alt = card.dataset.judul;
    $("lightboxCaption").textContent = card.dataset.judul;
    $("lightbox").hidden = false;
  }));
  observeReveals();
}

$("lightboxClose").addEventListener("click", () => { $("lightbox").hidden = true; });
$("lightbox").addEventListener("click", e => { if (e.target === $("lightbox")) $("lightbox").hidden = true; });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("lightbox").hidden) $("lightbox").hidden = true; });

function renderPengumuman(){
  const box = $("pengumumanList");
  if (!box) return;
  box.innerHTML = pengumumanList.length ? pengumumanList.map(p => `
    <article class="pengumuman-item reveal">
      <div class="pengumuman-tgl"><strong>${esc((p.tanggal || "").slice(8,10))}</strong><span>${esc((p.tanggal || "").slice(5,7))}</span></div>
      <div><span class="pengumuman-kat">${esc(p.kategori || "Informasi")}</span><h3>${esc(p.judul)}</h3><p>${esc(p.isi)}</p></div>
    </article>`).join("") : `<p class="galeri-empty">Belum ada pengumuman.</p>`;
  observeReveals();
}

let activeKategori = "Semua";
function renderFilter(){
  const kats = ["Semua", ...new Set(cabangList.map(c => c.kategori))];
  $("filterBar").innerHTML = kats.map(k => `<button class="filter-chip ${k===activeKategori?"active":""}" data-kat="${k}">${k}</button>`).join("");
  $("filterBar").querySelectorAll(".filter-chip").forEach(btn => btn.addEventListener("click", () => {
    activeKategori = btn.dataset.kat;
    renderFilter(); renderCabang();
  }));
}
function renderCabang(){
  const list = cabangList.filter(c => activeKategori === "Semua" || c.kategori === activeKategori);
  $("cabangGrid").innerHTML = list.map((c,i) => `
    <article class="cabang-card reveal" data-id="${c.id}" tabindex="0" role="button" aria-label="Lihat detail ${c.nama}">
      <div class="card-top"><span class="card-number">0${i+1}</span><div class="card-icon">${icon(c.icon)}</div></div>
      <div class="card-body">
        <div class="card-title"><h3>${c.nama}</h3><span class="card-level">${c.level}</span></div>
        <p class="card-desc">${c.singkat}</p>
        <span class="card-unggulan">${icon("i-award")} ${c.unggulan}</span>
        <div class="card-meta">${icon("i-pin")} ${c.lokasi.length} lokasi: ${c.lokasi.map(l=>l.nama).join(" · ")}</div>
        <div class="card-meta">${icon("i-clock")} ${c.jadwal}</div>
        <div class="card-tags">${c.tags.map(t=>`<span>${t}</span>`).join("")}</div>
        <div class="card-footer">
          <div class="card-price"><small>Biaya bulanan</small><strong>${c.biaya.replace(" / bulan","")}<em> /bln</em></strong></div>
          <span class="card-link">Lihat Detail ${icon("i-arrow")}</span>
        </div>
      </div>
    </article>`).join("");
  $("cabangGrid").querySelectorAll(".cabang-card").forEach(card => {
    card.addEventListener("click", () => openModal(card.dataset.id));
    card.addEventListener("keydown", e => { if(e.key==="Enter"||e.key===" "){e.preventDefault();openModal(card.dataset.id);} });
  });
  observeReveals();
}

function renderProgram(){
  $("programGrid").innerHTML = programList.map(p => `
    <article class="program-card reveal">
      <span class="program-umur">${p.umur}</span>
      <h3>${p.nama}</h3><p>${p.desc}</p>
      <ul>${p.fitur.map(f=>`<li>${f}</li>`).join("")}</ul>
    </article>`).join("");
}
function renderPelatih(){
  $("pelatihGrid").innerHTML = pelatihList.map(p => {
    const initials = p.nama.replace(/^(Master|Coach|Sensei)\s+/,"").split(" ").map(w=>w[0]).join("").slice(0,2);
    return `<article class="pelatih-card reveal">
      <div class="avatar">${p.foto ? `<img src="${esc(p.foto)}" alt="${esc(p.nama)}">` : initials}</div>
      <div class="pelatih-info"><h3>${p.nama}</h3><div class="role">${p.role}</div><div class="meta">${p.rank} · ${p.exp} pengalaman</div></div>
      <div class="pelatih-quote">“${p.quote}”</div>
    </article>`;
  }).join("");
}

let activeHari = "Semua";
function renderJadwalFilter(){
  if (!$("dayTabs")) return;
  const hari = ["Semua","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"];
  $("dayTabs").innerHTML = hari.map(h => `<button class="day-tab ${h===activeHari?"active":""}" data-hari="${h}">${h}</button>`).join("");
  $("dayTabs").querySelectorAll(".day-tab").forEach(btn => btn.addEventListener("click", () => {
    activeHari = btn.dataset.hari; renderJadwalFilter(); renderJadwal();
  }));
  const cabangSel = $("jadwalCabang"), lokasiSel = $("jadwalLokasi");
  if(cabangSel.options.length === 1) cabangList.forEach(c => cabangSel.add(new Option(c.nama,c.id)));
  if(lokasiSel.options.length === 1) cabangList.forEach(c => c.lokasi.forEach(l => lokasiSel.add(new Option(l.nama,l.nama))));
}
function renderJadwal(){
  if (!$("jadwalList") || !$("jadwalCabang") || !$("jadwalLokasi")) return;
  const cabang = $("jadwalCabang").value, lokasi = $("jadwalLokasi").value;
  const list = jadwalList.filter(j =>
    (activeHari==="Semua"||j.hari===activeHari) &&
    (!cabang||j.cabangId===cabang) &&
    (!lokasi||j.lokasi===lokasi)
  );
  $("jadwalList").innerHTML = list.length ? list.map(j => {
    const c = cabangList.find(x=>x.id===j.cabangId);
    return `<div class="jadwal-item reveal">
      <div class="jadwal-day">${j.hari}</div><div class="jadwal-time">${j.jam}</div>
      <div class="jadwal-info"><strong>${c ? c.nama : "Cabang tidak ditemukan"}</strong><small>${j.lokasi} · ${j.pelatih}</small></div>
      <div class="jadwal-tag">${j.level}</div>
    </div>`;
  }).join("") : `<div class="jadwal-empty">Tidak ada jadwal yang cocok dengan filter. Coba pilih hari atau cabang lain.</div>`;
  observeReveals();
}

function renderTestimoni(){
  $("testimoniGrid").innerHTML = testimoniList.map(t => `
    <article class="testimoni-card reveal">
      <div class="quote-icon">${icon("i-quote")}</div>
      <div class="stars">${Array(t.rating).fill(icon("i-star")).join("")}</div>
      <p>“${t.teks}”</p>
      <div class="testi-head"><div class="testi-avatar">${t.foto ? `<img src="${esc(t.foto)}" alt="${esc(t.nama)}">` : esc(t.nama[0])}</div><div class="testi-meta"><strong>${esc(t.nama)}</strong><span>${esc(t.peran)}</span></div></div>
    </article>`).join("");
}
function renderAgenda(){
  $("agendaGrid").innerHTML = agendaList.map(a => `
    <div class="agenda-item">
      <div class="agenda-date"><strong>${a.tgl}</strong><span>${a.bln}</span></div>
      <div class="agenda-body"><h4>${a.judul}</h4><p>${a.desc}</p><span class="agenda-type">${a.jenis} · ${a.lokasi}</span></div>
    </div>`).join("");
}
function renderFaq(){
  $("faqList").innerHTML = faqList.map(f => `
    <details class="faq-item"><summary>${f.q}</summary><p>${f.a}</p></details>`).join("");
}

/* ============================================================
   FORM PENDAFTARAN
   ============================================================ */
const pickerBox = $("cabangPicker");
const pickerGrid = $("pickerGrid");
const pickedInput = $("cabangPilihan");
const pickerError = $("pickerError");
const lokasiGroup = $("lokasiGroup");
const lokasiList = $("lokasiList");
const lokasiHint = $("lokasiHint");
const lokasiInput = $("lokasiPilihan");
const lokasiError = $("lokasiError");
const ringkasanGroup = $("ringkasanGroup");
const ringkasan = $("ringkasan");

function renderPicker(){
  pickerGrid.innerHTML = cabangList.map(c => `
    <button type="button" class="picker-item ${pickedInput.value===c.id?"selected":""}" data-id="${c.id}">
      <span class="picker-item-icon">${icon(c.icon)}</span>
      <span class="picker-item-info"><strong>${c.nama}</strong><small>${c.kategori} · ${c.lokasi.length} lokasi</small></span>
      <span class="picker-item-check">${icon("i-check")}</span>
    </button>`).join("");
  pickerGrid.querySelectorAll(".picker-item").forEach(btn => btn.addEventListener("click", () => setPilihan(btn.dataset.id)));
}

function renderLokasi(){
  const c = cabangList.find(x=>x.id===pickedInput.value);
  if(!c){ lokasiGroup.hidden=true; lokasiList.innerHTML=""; return; }
  lokasiGroup.hidden=false;
  lokasiHint.textContent = `— ${c.lokasi.length} alamat untuk ${c.nama}, pilih salah satu`;
  lokasiList.innerHTML = c.lokasi.map((l,idx) => `
    <button type="button" class="lokasi-item ${lokasiInput.value===l.alamat?"selected":""}" data-idx="${idx}">
      <span class="lokasi-icon">${icon("i-pin")}</span>
      <span class="lokasi-info"><strong>${l.nama}</strong><span>${l.alamat}</span><small>${l.keterangan}</small></span>
      <span class="lokasi-check">${icon("i-check")}</span>
    </button>`).join("");
  lokasiList.querySelectorAll(".lokasi-item").forEach(btn => btn.addEventListener("click", () => {
    lokasiInput.value = c.lokasi[Number(btn.dataset.idx)].alamat;
    lokasiError.hidden = true;
    renderLokasi(); renderRingkasan();
  }));
}

function renderRingkasan(){
  const c = cabangList.find(x=>x.id===pickedInput.value);
  const program = $("programPilihan").selectedOptions[0]?.textContent || "";
  if(!c || !lokasiInput.value){ ringkasanGroup.hidden=true; return; }
  ringkasanGroup.hidden=false;
  ringkasan.innerHTML = `
    <div><small>Bela Diri</small><strong>${c.nama}</strong></div>
    <div><small>Lokasi</small><strong>${lokasiInput.value}</strong></div>
    ${program && !program.startsWith("--") ? `<div><small>Program</small><strong>${program}</strong></div>` : ""}`;
}

function setPilihan(id, autoScroll=true){
  pickedInput.value = id;
  lokasiInput.value = "";
  pickerError.hidden = true;
  renderPicker(); renderLokasi(); renderRingkasan();
  if(id && autoScroll) setTimeout(() => lokasiGroup.scrollIntoView({behavior:"smooth",block:"center"}),90);
}

/* ---------- Modal detail ---------- */
const modal = $("modal"), modalContent = $("modalContent");
function openModal(id){
  const c = cabangList.find(x=>x.id===id);
  if(!c) return;
  modalContent.innerHTML = `
    <div class="modal-hero">
      ${c.foto ? `<img class="modal-photo" src="${esc(c.foto)}" alt="${esc(c.nama)}">` : ""}
      <div class="modal-hero-top">
        <div class="modal-icon">${icon(c.icon)}</div>
        <div><span class="modal-sub">Cabang ${c.level} · ${c.kategori}</span><h2 id="modalTitle">${c.nama}</h2></div>
      </div>
      <p>${c.deskripsi}</p>
      <div class="modal-stats">
        ${c.stats.map(s=>`<div class="modal-stat"><strong>${s.n}</strong><span>${s.l}</span></div>`).join("")}
        <div class="modal-stat"><strong>${c.umur}</strong><span>Rentang Usia</span></div>
      </div>
    </div>
    <div class="modal-body">
      <div class="modal-section">
        <h3 class="modal-section-title">Profil Cabang</h3>
        <div class="modal-address">${icon("i-pin")}<div><strong>${c.lokasi.length} Lokasi Tersedia</strong><span>Pilih salah satu alamat pada form pendaftaran setelah cabang ini dipilih.</span></div></div>
        <div class="modal-lokasi-list">
          ${c.lokasi.map(l=>`<div class="modal-address">${icon("i-pin")}<div><strong>${l.nama}</strong><span>${l.alamat}<br>${l.keterangan}</span></div></div>`).join("")}
        </div>
        <div class="modal-grid" style="margin-top:16px">
          <div class="modal-info-box"><h4>Pelatih Utama</h4><p><strong style="color:#fff">${c.pelatih}</strong><br>${c.sabuk}</p></div>
          <div class="modal-info-box"><h4>Jadwal Latihan</h4><p>${c.jadwal}</p></div>
          <div class="modal-info-box"><h4>Biaya</h4><p><strong style="color:#fff">${c.biaya}</strong><br>Kelas percobaan pertama gratis</p></div>
          <div class="modal-info-box"><h4>Rentang Usia</h4><p>${c.umur}</p></div>
        </div>
        <p style="margin-top:16px">${c.profil.map(p=>"• "+p).join("<br>")}</p>
      </div>
      <div class="modal-section">
        <h3 class="modal-section-title">Prestasi Cabang</h3>
        <div class="prestasi-list">
          ${c.prestasi.map(p=>`<div class="prestasi-item"><span class="yr">${p.year}</span><div class="ttl"><strong>${p.title}</strong><span>${p.event}</span></div></div>`).join("")}
        </div>
      </div>
      <div class="modal-section">
        <h3 class="modal-section-title">Cara Mendaftar</h3>
        <div class="modal-grid">
          <div class="modal-info-box"><h4>Persyaratan</h4><ul>${c.syarat.map(s=>`<li>${icon("i-check")}<span>${s}</span></li>`).join("")}</ul></div>
          <div class="modal-info-box"><h4>Langkah Pendaftaran</h4>
            <ul>
              <li>${icon("i-check")}<span>Isi form pendaftaran di halaman utama</span></li>
              <li>${icon("i-check")}<span>Pilih bela diri lalu salah satu alamatnya</span></li>
              <li>${icon("i-check")}<span>Ikuti kelas percobaan gratis</span></li>
              <li>${icon("i-check")}<span>Lengkapi administrasi &amp; mulai latihan</span></li>
            </ul>
          </div>
        </div>
      </div>
      <div class="modal-cta">
        <div><h4>Siap mulai latihan ${c.nama}?</h4><p>Daftar sekarang dan dapatkan kelas percobaan gratis.</p></div>
        <button class="btn" data-daftar="${c.id}">Daftar ${c.nama} ${icon("i-arrow")}</button>
      </div>
    </div>`;
  modal.hidden = false;
  document.body.classList.add("modal-open");
  modal.querySelector(".modal-close").focus();
  modal.querySelector("[data-daftar]").addEventListener("click", () => {
    closeModal(); setPilihan(c.id,false);
    if(location.hash === "#/daftar") showPage("daftar", false);
    else location.hash = "#/daftar";
    setTimeout(() => $("pendaftaran").scrollIntoView({behavior:"smooth"}), 150);
  });
}
function closeModal(){ modal.hidden=true; document.body.classList.remove("modal-open"); }
modal.addEventListener("click", e => { if(e.target.closest("[data-close]")) closeModal(); });
document.addEventListener("keydown", e => { if(e.key==="Escape"&&!modal.hidden) closeModal(); });
document.querySelectorAll("[data-cabang-link]").forEach(link => link.addEventListener("click", e => { e.preventDefault(); openModal(link.dataset.cabangLink); }));

/* ---------- Submit form ---------- */
const form = $("daftarForm"), successBox = $("formSuccess"), errorBox = $("formError");
form.addEventListener("submit", async e => {
  e.preventDefault();
  errorBox.hidden = true;
  let valid = true;
  ["nama","email","telepon","usia"].forEach(id => {
    const el = $(id), ok = el.value.trim()!=="";
    el.classList.toggle("error",!ok); if(!ok) valid=false;
  });
  const email = $("email");
  if(email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)){ email.classList.add("error"); valid=false; }
  if(!pickedInput.value){ pickerError.hidden=false; valid=false; }
  if(!lokasiInput.value){ lokasiError.hidden=false; valid=false; }
  if(!valid) return;

  const c = cabangList.find(x=>x.id===pickedInput.value);
  const nama = $("nama").value.trim(), lokasi = lokasiInput.value;
  const payload = {
    nama,
    email: email.value.trim(),
    telepon: $("telepon").value.trim(),
    usia: Number($("usia").value),
    program: $("programPilihan").value,
    cabangId: pickedInput.value,
    cabangNama: c ? c.nama : "",
    lokasi,
    catatan: $("catatan").value.trim(),
    website: form.elements.website.value
  };
  const submitBtn = form.querySelector('button[type="submit"]');
  const originalLabel = submitBtn.innerHTML;
  submitBtn.disabled = true;
  submitBtn.textContent = "Mengirim…";
  try {
    const res = await fetch("/api/registrations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if(!res.ok){
      let message = "Pendaftaran gagal dikirim. Coba lagi.";
      try { const data = await res.json(); if(data.error) message = data.error; } catch(_) {}
      throw new Error(message);
    }
    $("successDetail").textContent = `Terima kasih, ${nama}! Kami akan menghubungimu untuk kelas percobaan gratis cabang ${c ? c.nama : ""} di ${lokasi}.`;
    successBox.hidden = false;
    track("pendaftaran", "#/daftar");
    form.reset();
    setPilihan("",false);
    successBox.scrollIntoView({behavior:"smooth",block:"center"});
  } catch(err) {
    errorBox.textContent = err.message;
    errorBox.hidden = false;
    errorBox.scrollIntoView({behavior:"smooth",block:"center"});
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalLabel;
  }
});
form.querySelectorAll("input, select").forEach(el => {
  el.addEventListener("input", () => el.classList.remove("error"));
  el.addEventListener("change", () => el.classList.remove("error"));
});
$("programPilihan").addEventListener("change", renderRingkasan);

/* ---------- Ruang konsultasi ---------- */
const konsForm = $("konsultasiForm");
if (konsForm) {
  konsForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const nama = $("konsNama").value.trim(), kontak = $("konsKontak").value.trim(), pesan = $("konsPesan").value.trim();
    const err = $("konsError"), ok = $("konsSuccess");
    err.hidden = true; ok.hidden = true;
    if (!nama || !kontak || !pesan) { err.textContent = "Nama, kontak, dan pesan wajib diisi."; err.hidden = false; return; }
    const btn = konsForm.querySelector("button[type=submit]");
    btn.disabled = true;
    try {
      const res = await fetch("/api/konsultasi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nama, kontak, pesan, website: konsForm.elements.website.value }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Pesan gagal dikirim.");
      }
      ok.hidden = false;
      track("konsultasi", "#/informasi");
      konsForm.reset();
    } catch (ex) {
      err.textContent = ex.message;
      err.hidden = false;
    } finally {
      btn.disabled = false;
    }
  });
}

/* ============================================================
   AREA ANGGOTA
   AREA ANGGOTA
   ============================================================ */
const memberLoginBox = $("anggotaLogin"), memberPanel = $("anggotaPanel");
const memberError = $("memberError");
let currentMember = null;

function renderMemberList(box, items, formatter) {
  if (!box) return;
  box.innerHTML = items.length ? items.map((item, idx) => formatter(item, idx)).join("") : `<p class="anggota-kosong">Belum ada data.</p>`;
}

function videoEmbed(url){
  const u = String(url || "").trim();
  if (!/^https?:\/\//i.test(u)) return "";
  let m = u.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]+)/i);
  if (m) return `https://www.youtube.com/embed/${m[1]}`;
  m = u.match(/vimeo\.com\/(\d+)/i);
  if (m) return `https://player.vimeo.com/video/${m[1]}`;
  return u;
}

let currentMateri = [];
let activeMateriJenis = "Video";
let activeMateriIndex = 0;
const MATERI_JENIS = ["Video", "Dokumen", "Artikel"];

function materiListFilter() {
  const q = ($("materiSearch") ? $("materiSearch").value : "").trim().toLowerCase();
  return currentMateri.filter(m => {
    const cocokJenis = (m.jenis || "Artikel") === activeMateriJenis;
    const cocokCari = !q || [m.judul, m.deskripsi, m.isi].join(" ").toLowerCase().includes(q);
    return cocokJenis && cocokCari;
  });
}
if ($("materiSearch")) $("materiSearch").addEventListener("input", () => {
  activeMateriIndex = 0;
  renderMateriNav(); renderMateriView();
});

function renderMateriNav() {
  const tabs = $("materiTabs"), nav = $("materiNav");
  if (!tabs || !nav) return;
  tabs.innerHTML = MATERI_JENIS.map(t => {
    const n = currentMateri.filter(m => (m.jenis || "Artikel") === t).length;
    return `<button type="button" class="materi-tab ${t === activeMateriJenis ? "active" : ""}" data-jenis="${t}">${t} <span>${n}</span></button>`;
  }).join("");
  tabs.querySelectorAll("[data-jenis]").forEach(btn => btn.addEventListener("click", () => {
    activeMateriJenis = btn.dataset.jenis;
    activeMateriIndex = 0;
    renderMateriNav(); renderMateriView();
  }));

  const list = materiListFilter();
  nav.innerHTML = list.length ? list.map((m, i) => `
    <button type="button" class="materi-item ${i === activeMateriIndex ? "active" : ""}" data-materi="${i}">
      <span>${esc(m.judul)}</span><small>${esc(m.deskripsi || "")}</small>
    </button>`).join("") : `<p class="materi-empty">Belum ada materi di kategori ini.</p>`;
  nav.querySelectorAll("[data-materi]").forEach(btn => btn.addEventListener("click", () => {
    activeMateriIndex = Number(btn.dataset.materi);
    renderMateriNav(); renderMateriView();
  }));
}

function renderMateriView() {
  const view = $("materiView");
  if (!view) return;
  const list = materiListFilter();
  const m = list[activeMateriIndex];
  if (!m) { view.innerHTML = `<div class="materi-empty-view">Pilih materi untuk menampilkannya di sini.</div>`; return; }
  const jenis = m.jenis || "Artikel";
  let media = "";
  if (jenis === "Video") {
    if (m.file) media = `<video class="materi-player" controls preload="metadata" src="${esc(m.file)}"></video>`;
    else if (m.tautan) {
      const embed = videoEmbed(m.tautan);
      if (embed) media = `<div class="materi-embed"><iframe src="${esc(embed)}" title="${esc(m.judul)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`;
    }
    if (!media) media = `<p class="materi-empty-view">Video belum tersedia.</p>`;
  } else if (jenis === "Dokumen") {
    const src = m.file || m.tautan;
    if (src && /\.pdf($|\?)/i.test(src)) media = `<iframe class="materi-pdf" src="${esc(src)}" title="${esc(m.judul)}"></iframe>`;
    else if (src) media = `<a class="btn btn-primary" href="${esc(src)}" target="_blank" rel="noopener">Buka Dokumen ↗</a>`;
    else media = `<p class="materi-empty-view">Dokumen belum tersedia.</p>`;
    if (src) media += `<a class="materi-download" href="${esc(src)}" download>Unduh file ↧</a>`;
  } else {
    media = `<article class="materi-isi">${esc(m.isi || "Belum ada isi materi.")}</article>`;
    if (m.file || m.tautan) media += `<a class="materi-download" href="${esc(m.file || m.tautan)}" target="_blank" rel="noopener">Lampiran ↗</a>`;
  }
  view.innerHTML = `
    <div class="materi-view-head"><span class="materi-label">${esc(jenis)}</span><h3>${esc(m.judul)}</h3><p>${esc(m.deskripsi || "")}</p></div>
    ${media}`;
}

function initMateriPage(data) {
  currentMateri = data.materi || [];
  activeMateriJenis = MATERI_JENIS.find(t => currentMateri.some(m => (m.jenis || "Artikel") === t)) || "Artikel";
  activeMateriIndex = 0;
  renderMateriNav(); renderMateriView();
}

function renderMemberDashboard(data) {
  currentMateri = data.materi || [];
  $("memberSapa").textContent = `Selamat datang, ${currentMember.nama}`;
  const c = cabangList.find(x => x.id === currentMember.cabangId);
  $("memberMeta").textContent = `Anggota ${c ? c.nama : currentMember.cabangId} · ${currentMember.username}`;
  $("profNama").value = currentMember.nama || "";
  $("profEmail").value = currentMember.email || "";
  $("profTelepon").value = currentMember.telepon || "";
  renderMemberList($("memberJadwal"), data.jadwal || [], j => `
    <div class="anggota-item"><strong>${esc(j.hari)} · ${esc(j.jam)}</strong><small>${esc(j.level || "")} · ${esc(j.pelatih || "")}</small></div>`);
  renderMemberList($("memberBayar"), data.jadwalBayar || [], j => `
    <div class="anggota-item"><strong>${esc(j.nama)} — Rp ${Number(j.nominal || 0).toLocaleString("id-ID")}</strong><small>${esc(j.tanggal || "")} · ${esc(j.keterangan || "")}</small></div>`);
  memberLoginBox.hidden = true;
  memberPanel.hidden = false;
}

async function initMember() {
  if (!memberLoginBox) return;
  try {
    const me = await fetch("/api/member/me");
    if (!me.ok) return;
    currentMember = await me.json();
    const res = await fetch("/api/member/data");
    if (res.ok) { const data = await res.json(); renderMemberDashboard(data); initMateriPage(data); }
  } catch (_) { /* biarkan form login tampil */ }
}

const memberForm = $("memberLoginForm");
if (memberForm) {
  memberForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    memberError.hidden = true;
    const btn = memberForm.querySelector("button[type=submit]");
    btn.disabled = true;
    try {
      const res = await fetch("/api/member/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: $("memberUser").value.trim(), password: $("memberPass").value.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Login gagal.");
      currentMember = data;
      const d = await fetch("/api/member/data");
      if (!d.ok) throw new Error("Gagal memuat data anggota.");
      const memberData = await d.json();
      renderMemberDashboard(memberData);
      initMateriPage(memberData);
      memberForm.reset();
    } catch (err) {
      memberError.textContent = err.message;
      memberError.hidden = false;
    } finally {
      btn.disabled = false;
    }
  });
}

const memberLogout = $("memberLogout");
if (memberLogout) memberLogout.addEventListener("click", async () => {
  await fetch("/api/member/logout", { method: "POST" });
  currentMember = null;
  currentMateri = [];
  memberPanel.hidden = true;
  memberLoginBox.hidden = false;
});

/* ---------- Lupa password & profil anggota ---------- */
const forgotToggle = $("forgotToggle");
if (forgotToggle) forgotToggle.addEventListener("click", () => {
  $("forgotForm").hidden = !$("forgotForm").hidden;
  $("resetForm").hidden = true;
});
const forgotForm = $("forgotForm");
if (forgotForm) forgotForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const result = $("forgotResult");
  result.hidden = false;
  try {
    const res = await fetch("/api/member/forgot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: $("forgotUser").value.trim() }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { result.textContent = data.error || "Gagal meminta token."; return; }
    result.textContent = data.token ? `Token reset: ${data.token} (berlaku 30 menit)` : data.pesan;
    $("resetForm").hidden = false;
  } catch (err) { result.textContent = err.message; }
});
const resetForm = $("resetForm");
if (resetForm) resetForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const err = $("resetError"); err.hidden = true;
  try {
    const res = await fetch("/api/member/reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: $("resetToken").value.trim(), password: $("resetPass").value.trim() }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { err.textContent = data.error || "Gagal mengganti password."; err.hidden = false; return; }
    $("resetForm").hidden = true; $("forgotForm").hidden = true;
    $("forgotResult").hidden = false;
    $("forgotResult").textContent = "Password berhasil diganti. Silakan login kembali.";
    $("resetForm").reset();
  } catch (e2) { err.textContent = e2.message; err.hidden = false; }
});
const profileForm = $("memberProfileForm");
if (profileForm) profileForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    const res = await fetch("/api/member/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nama: $("profNama").value.trim(),
        email: $("profEmail").value.trim(),
        telepon: $("profTelepon").value.trim(),
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { $("profResult").textContent = data.error || "Gagal menyimpan."; $("profResult").hidden = false; return; }
    currentMember = data;
    $("memberSapa").textContent = `Selamat datang, ${data.nama}`;
    $("memberMeta").textContent = `Anggota ${cabangList.find(x => x.id === data.cabangId)?.nama || data.cabangId} · ${data.username}`;
    $("profResult").textContent = "Profil tersimpan.";
    $("profResult").hidden = false;
    setTimeout(() => { $("profResult").hidden = true; }, 2500);
  } catch (err) { $("profResult").textContent = err.message; $("profResult").hidden = false; }
});

/* ============================================================
   UI UMUM
   ============================================================ */
const navbar = $("navbar"), menuToggle = $("menuToggle"), navMenu = $("navMenu"), toTop = $("toTop");
window.addEventListener("scroll", () => {
  navbar.classList.toggle("scrolled", window.scrollY>30);
  toTop.classList.toggle("show", window.scrollY>500);
});
menuToggle.addEventListener("click", () => navMenu.classList.toggle("open"));
navMenu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => navMenu.classList.remove("open")));
toTop.addEventListener("click", () => window.scrollTo({top:0,behavior:"smooth"}));

const sections = [...document.querySelectorAll("main section[data-page]")];
const pageNames = new Set(sections.map(s => s.dataset.page));
const pageLinks = [...document.querySelectorAll("[data-page-link]")];

function currentPageName(){
  const match = location.hash.match(/^#\/([a-z-]+)/);
  return match && pageNames.has(match[1]) ? match[1] : "beranda";
}
function showPage(name, scrollTop = true){
  if(!pageNames.has(name)) name = "beranda";
  sections.forEach(sec => { sec.hidden = sec.dataset.page !== name; });
  pageLinks.forEach(link => link.classList.toggle("active", link.dataset.pageLink === name));
  if(scrollTop) window.scrollTo(0,0);
}
function routePage(){
  if(location.hash && !location.hash.startsWith("#/")) return; // biarkan anchor lain (#admin, dsb.)
  const name = currentPageName();
  showPage(name);
  track("pageview", "#/" + name);
}
pageLinks.forEach(link => link.addEventListener("click", e => {
  e.preventDefault();
  const page = link.dataset.pageLink;
  if(location.hash === "#/" + page) routePage();
  else location.hash = "#/" + page;
  navMenu.classList.remove("open");
}));
window.addEventListener("hashchange", routePage);

const revealObserver = new IntersectionObserver(entries => entries.forEach(en => {
  if(en.isIntersecting){ en.target.classList.add("visible"); revealObserver.unobserve(en.target); }
}),{threshold:.12});
function observeReveals(){ document.querySelectorAll(".reveal:not(.visible)").forEach(el => revealObserver.observe(el)); }

/* ---------- Inisialisasi ---------- */
programList.forEach(p => $("programPilihan").add(new Option(p.nama,p.nama)));
renderPrestasi();
renderGaleriFilter(); renderGaleri();
renderPengumuman();
renderFilter(); renderCabang();
renderProgram(); renderPelatih();
renderJadwalFilter(); renderJadwal();
renderTestimoni(); renderAgenda(); renderFaq();
renderPicker(); renderLokasi(); renderRingkasan();
fetch("/api/content").then(r => r.ok ? r.json() : null).then(d => { if (d && d.profil) applySiteMeta(d.profil); }).catch(() => {});
initMember();
if ($("jadwalCabang")) $("jadwalCabang").addEventListener("change", renderJadwal);
if ($("jadwalLokasi")) $("jadwalLokasi").addEventListener("change", renderJadwal);
observeReveals();
routePage();

