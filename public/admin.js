/* ============================================================
   PERKASA ADMIN PANEL (superadmin)
   Mengelola profil website, cabang & lokasi, program, pelatih,
   jadwal, testimoni, agenda, FAQ, prestasi, akun admin, backup.

   Catatan: data dan autentikasi ditangani server (server.js,
   data/db.json), bukan disimpan di browser.
   ============================================================ */
(function () {
  "use strict";

  /* ---------------- Helper ---------------- */
  const $ = (id) => document.getElementById(id);
  const esc = (v) =>
    String(v ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const clone = (v) => JSON.parse(JSON.stringify(v));
  const slugify = (s) =>
    String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "item";

  function uniqueId(base, used) {
    let id = base, n = 2;
    while (used.includes(id)) id = `${base}-${n++}`;
    return id;
  }

  /* ---------------- State & API ---------------- */
  const API = "/api";

  const PROFIL_DEFAULT = {
    brandName: "PERKASA",
    brandSub: "MARTIAL ARTS CLUB",
    tagline: "Tempa tubuh, tajamkan jiwa. Membentuk disiplin dan mental juara sejak 2009.",
    heroEyebrow: "BERDIRI SEJAK 2009 · 6 ILMU · 18 LOKASI",
    heroTitleMain: "TEMPA TUBUH,",
    heroTitleAccent: "TAJAMKAN JIWA.",
    heroDesc: "Lebih dari sekadar bela diri. Kami membangun disiplin, kepercayaan diri, dan mental juara — satu tendangan pada satu waktu.",
    stats: [
      { n: "1.500+", l: "Member Aktif" },
      { n: "86", l: "Medali & Trofi" },
      { n: "6", l: "Cabang Ilmu" },
      { n: "18", l: "Lokasi Latihan" },
    ],
    address: "Jl. Melati No. 88, Jakarta Selatan",
    whatsapp: "0812-3456-7890",
    email: "info@perkasaclub.id",
  };

  let PROFIL = { ...PROFIL_DEFAULT };
  let CURRENT_USER = null;

  async function api(path, options = {}) {
    const init = { credentials: "same-origin", method: options.method || "GET", headers: {} };
    if (options.body !== undefined) {
      init.headers["Content-Type"] = "application/json";
      init.body = JSON.stringify(options.body);
    }
    const res = await fetch(API + path, init);
    let data = null;
    try { data = await res.json(); } catch (e) { data = null; }
    if (!res.ok) {
      const err = new Error((data && data.error) || `Permintaan gagal (${res.status}).`);
      err.status = res.status;
      throw err;
    }
    return data;
  }

  function buildBackup() {
    const data = { profil: PROFIL };
    Object.entries(COLLECTIONS).forEach(([k, cfg]) => { data[k] = cfg.get(); });
    return data;
  }

  function applyContent(content) {
    if (!content || typeof content !== "object") return;
    if (content.profil) PROFIL = { ...PROFIL_DEFAULT, ...content.profil };
    Object.entries(COLLECTIONS).forEach(([k, cfg]) => {
      if (Array.isArray(content[k])) cfg.set(content[k]);
    });
  }

  async function loadContent() {
    const content = await api("/content");
    applyContent(content);
    refreshSite();
    return content;
  }

  async function saveContent() {
    await api("/content", { method: "PUT", body: buildBackup() });
  }

  /* ---------------- Pilihan dropdown ---------------- */
  const ICON_OPTIONS = [
    { value: "i-bolt", label: "Petir" },
    { value: "i-fist", label: "Kepalan" },
    { value: "i-hand", label: "Telapak tangan" },
    { value: "i-judo", label: "Judo / bantingan" },
    { value: "i-glove", label: "Sarung tinju" },
    { value: "i-dragon", label: "Naga" },
    { value: "i-award", label: "Medali" },
    { value: "i-star", label: "Bintang" },
    { value: "i-users", label: "Orang banyak" },
    { value: "i-clock", label: "Jam" },
  ];
  const HARI_OPTIONS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];

  /* ---------------- Definisi koleksi ---------------- */
  const COLLECTIONS = {
    cabang: {
      label: "Cabang Bela Diri",
      singular: "Cabang",
      desc: "Kelola cabang, profil, prestasi, harga, dan lokasi latihan.",
      get: () => cabangList,
      set: (v) => { cabangList = v; },
      titleKey: "nama",
      title: (c) => c.nama,
      meta: (c) => `${c.kategori} · ${c.level} · ${(c.lokasi || []).length} lokasi`,
      idFromTitle: true,
      blank: () => ({
        id: "cabang-baru", nama: "Cabang Baru", icon: "i-fist", level: "", kategori: "Striking",
        singkat: "", deskripsi: "", unggulan: "", lokasi: [], jadwal: "", biaya: "Rp 0 / bulan",
        umur: "", pelatih: "", sabuk: "", stats: [], profil: [], prestasi: [], syarat: [], tags: [],
      }),
      fields: [
        { key: "nama", label: "Nama Cabang", type: "text" },
        { key: "icon", label: "Ikon", type: "select", options: ICON_OPTIONS },
        { key: "level", label: "Level / Aliran", type: "text", placeholder: "Contoh: Olimpiade, Shotokan" },
        { key: "kategori", label: "Kategori", type: "text", placeholder: "Striking / Grappling / Seni Gerak" },
        { key: "singkat", label: "Deskripsi Singkat", type: "textarea", wide: true },
        { key: "deskripsi", label: "Deskripsi Lengkap", type: "textarea", rows: 4, wide: true },
        { key: "foto", label: "Foto Cabang", type: "image", wide: true, hint: "PNG/JPG/WebP/GIF, maks 3 MB. Tampil di detail cabang." },
        { key: "unggulan", label: "Prestasi Unggulan", type: "text" },
        { key: "jadwal", label: "Jadwal", type: "text" },
        { key: "biaya", label: "Biaya Bulanan", type: "text", placeholder: "Rp 350.000 / bulan" },
        { key: "umur", label: "Rentang Usia", type: "text" },
        { key: "pelatih", label: "Pelatih Utama", type: "text" },
        { key: "sabuk", label: "Sertifikasi / Sabuk", type: "text" },
        { key: "tags", label: "Tag", type: "tags", hint: "Pisahkan dengan koma.", wide: true },
        { key: "stats", label: "Statistik", type: "pairs", keys: ["n", "l"], hint: "Satu per baris: angka | label", wide: true },
        { key: "profil", label: "Poin Profil", type: "lines", hint: "Satu poin per baris.", wide: true },
        { key: "syarat", label: "Persyaratan", type: "lines", hint: "Satu syarat per baris.", wide: true },
        { key: "prestasi", label: "Prestasi Cabang", type: "pairs", keys: ["year", "title", "event"], hint: "tahun | judul | event", wide: true },
        { key: "lokasi", label: "Lokasi Latihan", type: "lokasi", wide: true },
      ],
    },
    program: {
      label: "Program Latihan",
      singular: "Program",
      desc: "Kelas dan program yang tampil di halaman utama.",
      get: () => programList,
      set: (v) => { programList = v; },
      titleKey: "nama",
      title: (p) => p.nama,
      meta: (p) => `${p.umur} · ${(p.fitur || []).length} fitur`,
      blank: () => ({ nama: "Program Baru", umur: "Semua usia", icon: "i-star", desc: "", fitur: [] }),
      fields: [
        { key: "nama", label: "Nama Program", type: "text" },
        { key: "umur", label: "Rentang Usia", type: "text" },
        { key: "icon", label: "Ikon", type: "select", options: ICON_OPTIONS },
        { key: "desc", label: "Deskripsi", type: "textarea", wide: true },
        { key: "fitur", label: "Fitur", type: "lines", hint: "Satu fitur per baris.", wide: true },
      ],
    },
    pelatih: {
      label: "Tim Pelatih",
      singular: "Pelatih",
      desc: "Profil pelatih dan instruktur.",
      get: () => pelatihList,
      set: (v) => { pelatihList = v; },
      titleKey: "nama",
      title: (p) => p.nama,
      meta: (p) => `${p.role} · ${p.exp}`,
      blank: () => ({ nama: "Pelatih Baru", role: "", rank: "", exp: "", quote: "" }),
      fields: [
        { key: "nama", label: "Nama", type: "text" },
        { key: "role", label: "Peran", type: "text" },
        { key: "rank", label: "Sabuk / Sertifikasi", type: "text" },
        { key: "exp", label: "Pengalaman", type: "text", placeholder: "Contoh: 10 tahun" },
        { key: "foto", label: "Foto Pelatih", type: "image", wide: true },
        { key: "quote", label: "Kutipan", type: "textarea", wide: true },
      ],
    },
    jadwal: {
      label: "Jadwal Latihan",
      singular: "Jadwal",
      desc: "Jadwal per hari, cabang, dan lokasi.",
      get: () => jadwalList,
      set: (v) => { jadwalList = v; },
      titleKey: "jam",
      title: (j) => `${j.hari} · ${j.jam}`,
      meta: (j) => {
        const c = cabangList.find((x) => x.id === j.cabangId);
        return `${c ? c.nama : "Cabang tidak ditemukan"} · ${j.lokasi} · ${j.level}`;
      },
      blank: () => ({
        hari: "Senin", jam: "07.00",
        cabangId: cabangList[0] ? cabangList[0].id : "",
        lokasi: cabangList[0] && cabangList[0].lokasi[0] ? cabangList[0].lokasi[0].nama : "",
        level: "Pemula", pelatih: "",
      }),
      fields: [
        { key: "hari", label: "Hari", type: "select", options: HARI_OPTIONS },
        { key: "jam", label: "Jam", type: "text", placeholder: "18.00" },
        { key: "cabangId", label: "Cabang", type: "select", options: () => cabangList.map((c) => ({ value: c.id, label: c.nama })) },
        { key: "lokasi", label: "Lokasi", type: "text", hint: "Nama lokasi dari cabang terpilih." },
        { key: "level", label: "Level", type: "text", placeholder: "Pemula / Anak / Dewasa" },
        { key: "pelatih", label: "Pelatih", type: "text" },
      ],
    },
    testimoni: {
      label: "Testimoni",
      singular: "Testimoni",
      desc: "Cerita anggota yang tampil di halaman.",
      get: () => testimoniList,
      set: (v) => { testimoniList = v; },
      titleKey: "nama",
      title: (t) => t.nama,
      meta: (t) => `${t.peran} · ${t.rating} bintang`,
      blank: () => ({ nama: "Anggota Baru", peran: "Anggota", teks: "", rating: 5 }),
      fields: [
        { key: "nama", label: "Nama", type: "text" },
        { key: "peran", label: "Peran", type: "text" },
        { key: "rating", label: "Rating (1–5)", type: "number", min: 1, max: 5 },
        { key: "foto", label: "Foto Anggota", type: "image", wide: true },
        { key: "teks", label: "Isi Testimoni", type: "textarea", rows: 4, wide: true },
      ],
    },
    agenda: {
      label: "Agenda & Event",
      singular: "Agenda",
      desc: "Acara mendatang yang tampil di halaman.",
      get: () => agendaList,
      set: (v) => { agendaList = v; },
      titleKey: "judul",
      title: (a) => a.judul,
      meta: (a) => `${a.tgl} ${a.bln} · ${a.jenis} · ${a.lokasi}`,
      blank: () => ({ tgl: "01", bln: "JAN", judul: "Agenda Baru", desc: "", jenis: "Event", lokasi: "" }),
      fields: [
        { key: "tgl", label: "Tanggal (2 digit)", type: "text", placeholder: "12" },
        { key: "bln", label: "Bulan (3 huruf)", type: "text", placeholder: "JAN" },
        { key: "judul", label: "Judul", type: "text" },
        { key: "jenis", label: "Jenis", type: "text", placeholder: "Event / Workshop" },
        { key: "lokasi", label: "Lokasi", type: "text" },
        { key: "desc", label: "Deskripsi", type: "textarea", wide: true },
      ],
    },
    faq: {
      label: "FAQ",
      singular: "FAQ",
      desc: "Pertanyaan umum yang tampil di halaman.",
      get: () => faqList,
      set: (v) => { faqList = v; },
      titleKey: "q",
      title: (f) => f.q,
      meta: (f) => `${(f.a || "").slice(0, 60)}…`,
      blank: () => ({ q: "Pertanyaan baru?", a: "" }),
      fields: [
        { key: "q", label: "Pertanyaan", type: "text", wide: true },
        { key: "a", label: "Jawaban", type: "textarea", rows: 4, wide: true },
      ],
    },
    prestasi: {
      label: "Prestasi Klub",
      singular: "Prestasi",
      desc: "Pencapaian klub di bagian Prestasi.",
      get: () => prestasiClub,
      set: (v) => { prestasiClub = v; },
      titleKey: "title",
      title: (p) => p.title,
      meta: (p) => `${p.year} · ${(p.desc || "").slice(0, 50)}…`,
      blank: () => ({ year: String(new Date().getFullYear()), title: "Prestasi Baru", desc: "", foto: "" }),
      fields: [
        { key: "year", label: "Tahun", type: "text" },
        { key: "title", label: "Judul", type: "text" },
        { key: "desc", label: "Deskripsi", type: "textarea", wide: true },
        { key: "foto", label: "Foto Prestasi", type: "image", wide: true, hint: "PNG/JPG/WebP/GIF, maks 3 MB. Tampil di kartu prestasi." },
      ],
    },
    galeri: {
      label: "Galeri Foto",
      singular: "Foto",
      desc: "Foto kejuaraan, medali, dan kegiatan klub di halaman Prestasi.",
      get: () => galeriList,
      set: (v) => { galeriList = v; },
      titleKey: "judul",
      title: (g) => g.judul,
      meta: (g) => (g.keterangan || "").slice(0, 60),
      blank: () => ({ judul: "Foto Baru", keterangan: "", foto: "", jenis: "Prestasi" }),
      fields: [
        { key: "judul", label: "Judul Foto", type: "text", wide: true },
        { key: "jenis", label: "Kategori", type: "select", options: ["Prestasi", "Pelatihan"] },
        { key: "keterangan", label: "Keterangan", type: "textarea", rows: 2, wide: true },
        { key: "foto", label: "Foto", type: "image", wide: true, hint: "PNG/JPG/WebP/GIF, maks 3 MB." },
      ],
    },
    pengumuman: {
      label: "Pengumuman",
      singular: "Pengumuman",
      desc: "Informasi dan pengumuman di halaman Informasi.",
      get: () => pengumumanList,
      set: (v) => { pengumumanList = v; },
      titleKey: "judul",
      title: (p) => p.judul,
      meta: (p) => `${p.tanggal || ""} · ${p.kategori || ""}`,
      blank: () => ({ judul: "Pengumuman Baru", isi: "", tanggal: new Date().toISOString().slice(0, 10), kategori: "Informasi" }),
      fields: [
        { key: "judul", label: "Judul", type: "text", wide: true },
        { key: "tanggal", label: "Tanggal", type: "text", placeholder: "YYYY-MM-DD" },
        { key: "kategori", label: "Kategori", type: "text" },
        { key: "isi", label: "Isi Pengumuman", type: "textarea", rows: 3, wide: true },
      ],
    },
    konsultasi: {
      label: "Pesan Konsultasi",
      singular: "Pesan",
      desc: "Pesan yang masuk lewat ruang konsultasi.",
      get: () => konsultasiList,
      set: (v) => { konsultasiList = v; },
      titleKey: "nama",
      title: (k) => k.nama,
      meta: (k) => `${k.kontak || ""} · ${k.status || "baru"}`,
      blank: () => ({ nama: "", kontak: "", pesan: "", status: "baru" }),
      fields: [
        { key: "nama", label: "Nama", type: "text" },
        { key: "kontak", label: "Kontak", type: "text" },
        { key: "status", label: "Status", type: "select", options: ["baru", "dibalas", "selesai"] },
        { key: "pesan", label: "Pesan", type: "textarea", rows: 4, wide: true },
      ],
    },
    materi: {
      label: "Materi Anggota",
      singular: "Materi",
      desc: "Materi latihan yang bisa diakses anggota.",
      get: () => materiList,
      set: (v) => { materiList = v; },
      titleKey: "judul",
      title: (m) => m.judul,
      meta: (m) => m.cabang || "Semua cabang",
      blank: () => ({ judul: "Materi Baru", deskripsi: "", cabang: "Semua", jenis: "Artikel", tautan: "", file: "", isi: "" }),
      fields: [
        { key: "judul", label: "Judul Materi", type: "text", wide: true },
        { key: "cabang", label: "Cabang", type: "text" },
        { key: "jenis", label: "Jenis Materi", type: "select", options: ["Artikel", "Video", "Dokumen"] },
        { key: "deskripsi", label: "Ringkasan", type: "textarea", rows: 2, wide: true },
        { key: "isi", label: "Isi Materi (bisa dibaca anggota)", type: "textarea", rows: 6, wide: true },
        { key: "tautan", label: "URL Video / Link", type: "text", hint: "YouTube, Vimeo, atau link lainnya." },
        { key: "file", label: "File PDF / Word / Video", type: "file", hint: "PDF/Word maks 10 MB · MP4/WebM maks 50 MB." },
      ],
    },
    jadwalBayar: {
      label: "Jadwal Pembayaran",
      singular: "Jadwal Bayar",
      desc: "Jadwal dan nominal pembayaran anggota.",
      get: () => jadwalBayarList,
      set: (v) => { jadwalBayarList = v; },
      titleKey: "nama",
      title: (j) => j.nama,
      meta: (j) => `${j.cabang || "Semua"} · Rp ${j.nominal || 0}`,
      blank: () => ({ nama: "Pembayaran Baru", cabang: "Semua", nominal: 0, tanggal: "", keterangan: "" }),
      fields: [
        { key: "nama", label: "Nama Pembayaran", type: "text" },
        { key: "cabang", label: "Cabang", type: "text" },
        { key: "nominal", label: "Nominal (Rp)", type: "number", min: 0 },
        { key: "tanggal", label: "Jadwal", type: "text" },
        { key: "keterangan", label: "Keterangan", type: "textarea", rows: 2, wide: true },
      ],
    },
    pemasukan: {
      label: "Pemasukan",
      singular: "Pemasukan",
      desc: "Catatan pemasukan keuangan klub.",
      get: () => pemasukanList,
      set: (v) => { pemasukanList = v; },
      titleKey: "keterangan",
      title: (p) => p.keterangan,
      meta: (p) => `${p.tanggal || ""} · Rp ${p.jumlah || 0}`,
      blank: () => ({ tanggal: new Date().toISOString().slice(0, 10), keterangan: "", kategori: "SPP", jumlah: 0 }),
      fields: [
        { key: "tanggal", label: "Tanggal", type: "text", placeholder: "YYYY-MM-DD" },
        { key: "kategori", label: "Kategori", type: "text" },
        { key: "jumlah", label: "Jumlah (Rp)", type: "number", min: 0 },
        { key: "keterangan", label: "Keterangan", type: "textarea", rows: 2, wide: true },
      ],
    },
    pengeluaran: {
      label: "Pengeluaran",
      singular: "Pengeluaran",
      desc: "Catatan pengeluaran keuangan klub.",
      get: () => pengeluaranList,
      set: (v) => { pengeluaranList = v; },
      titleKey: "keterangan",
      title: (p) => p.keterangan,
      meta: (p) => `${p.tanggal || ""} · Rp ${p.jumlah || 0}`,
      blank: () => ({ tanggal: new Date().toISOString().slice(0, 10), keterangan: "", kategori: "Operasional", jumlah: 0 }),
      fields: [
        { key: "tanggal", label: "Tanggal", type: "text", placeholder: "YYYY-MM-DD" },
        { key: "kategori", label: "Kategori", type: "text" },
        { key: "jumlah", label: "Jumlah (Rp)", type: "number", min: 0 },
        { key: "keterangan", label: "Keterangan", type: "textarea", rows: 2, wide: true },
      ],
    },
  };

  /* ---------------- Terapkan data ke halaman ---------------- */
  function refreshSite() {
    applyProfil();
    if (typeof applySiteMeta === "function") applySiteMeta(PROFIL);
    activeKategori = "Semua";
    activeHari = "Semua";
    renderPrestasi();
    renderGaleriFilter();
    renderGaleri();
    renderPengumuman();
    renderFilter();
    renderCabang();
    renderProgram();
    renderPelatih();
    rebuildJadwalFilters();
    renderJadwalFilter();
    renderJadwal();
    renderTestimoni();
    renderAgenda();
    renderFaq();
    rebuildProgramSelect();
    if (!cabangList.some((c) => c.id === pickedInput.value)) {
      pickedInput.value = "";
      lokasiInput.value = "";
    }
    renderPicker();
    renderLokasi();
    renderRingkasan();
    if (typeof observeReveals === "function") observeReveals();
  }

  function rebuildJadwalFilters() {
    const cs = $("jadwalCabang"), ls = $("jadwalLokasi");
    if (!cs || !ls) return;
    cs.innerHTML = `<option value="">Semua cabang</option>` +
      cabangList.map((c) => `<option value="${esc(c.id)}">${esc(c.nama)}</option>`).join("");
    ls.innerHTML = `<option value="">Semua lokasi</option>` +
      cabangList.flatMap((c) => (c.lokasi || []).map((l) => `<option value="${esc(l.nama)}">${esc(l.nama)}</option>`)).join("");
  }

  function rebuildProgramSelect() {
    const sel = $("programPilihan");
    if (!sel) return;
    const current = sel.value;
    sel.innerHTML = `<option value="">-- Pilih program (opsional) --</option>` +
      programList.map((p) => `<option value="${esc(p.nama)}">${esc(p.nama)}</option>`).join("");
    if ([...sel.options].some((o) => o.value === current)) sel.value = current;
  }

  function applyProfil() {
    const P = PROFIL;
    const logoHtml = P.logo
      ? `<img src="${esc(P.logo)}" alt="${esc(P.brandName)}">`
      : `<svg><use href="#i-bolt"></use></svg>`;

    document.querySelectorAll(".brand-mark, .adm-login-logo, .adm-side-mark").forEach((el) => {
      el.innerHTML = logoHtml;
      el.classList.toggle("has-logo", !!P.logo);
    });

    const heroEmblem = $("heroEmblem");
    if (heroEmblem) heroEmblem.innerHTML = `${logoHtml}<span>${esc(P.brandName)}</span>`;

    document.querySelectorAll(".brand-text").forEach((el) => {
      el.innerHTML = `${esc(P.brandName)}<em>${esc(P.brandSub)}</em>`;
    });

    const eyebrow = $("heroEyebrow");
    if (eyebrow) eyebrow.innerHTML = `<span class="eyebrow-line"></span> ${esc(P.heroEyebrow)}`;

    const title = $("heroTitle");
    if (title) title.innerHTML = `${esc(P.heroTitleMain)}<br><span>${esc(P.heroTitleAccent)}</span>`;

    const desc = $("heroDesc");
    if (desc) desc.textContent = P.heroDesc;

    const stats = $("heroStats");
    if (stats) {
      stats.innerHTML = (P.stats || []).map((s) => {
        const n = esc(s.n);
        const num = n.endsWith("+") ? `${n.slice(0, -1)}<span>+</span>` : n;
        return `<div class="stat"><strong>${num}</strong><small>${esc(s.l)}</small></div>`;
      }).join("");
    }

    const tagline = $("footerTagline");
    if (tagline) tagline.textContent = P.tagline;

    const contact = $("footerContact");
    if (contact) {
      contact.innerHTML = `<h5>Hubungi Kami</h5><p>${esc(P.address)}</p><p>WhatsApp: ${esc(P.whatsapp)}<br>Email: ${esc(P.email)}</p>`;
    }

    const daftar = $("daftarContact");
    if (daftar) daftar.innerHTML = `<svg><use href="#i-pin"></use></svg> ${esc(P.address)}`;

    const wa = $("waFloat");
    if (wa) {
      const digits = String(P.whatsapp).replace(/\D/g, "").replace(/^0/, "62");
      wa.href = `https://wa.me/${digits}?text=${encodeURIComponent(`Halo ${P.brandName}, saya ingin tahu tentang pendaftaran`)}`;
    }

    document.title = `${P.brandName} ${P.brandSub} — ${P.heroTitleMain} ${P.heroTitleAccent}`.replace(/\s+/g, " ").trim();
    applyFooterCabangLinks();
  }

  function applyFooterCabangLinks() {
    const col = $("footerCabangCol");
    if (!col) return;
    col.innerHTML = `<h5>Cabang</h5>` +
      cabangList.map((c) => `<a href="#cabang" data-cabang-link="${esc(c.id)}">${esc(c.nama)}</a>`).join("");
    col.querySelectorAll("[data-cabang-link]").forEach((a) => {
      a.addEventListener("click", (e) => { e.preventDefault(); openModal(a.dataset.cabangLink); });
    });
  }

  /* ---------------- Overlay admin ---------------- */
  const overlay = document.createElement("div");
  overlay.className = "adm-overlay";
  overlay.id = "admOverlay";
  overlay.hidden = true;
  overlay.innerHTML = `
    <section class="adm-login" id="admLogin">
      <form class="adm-login-card" id="admLoginForm" novalidate>
        <div class="adm-login-logo"><svg><use href="#i-bolt"></use></svg></div>
        <span class="adm-kicker">Panel Superadmin</span>
        <h2>Masuk untuk Mengelola Website</h2>
        <p>Edit profil website, cabang bela diri, jadwal, dan konten lainnya.</p>
        <label>Username<input type="text" id="admUser" autocomplete="username" placeholder="superadmin"></label>
        <label>Password<input type="password" id="admPass" autocomplete="current-password" placeholder="••••••••"></label>
        <p class="adm-error" id="admLoginError" hidden>Username atau password salah.</p>
        <button type="submit" class="btn btn-primary btn-block">Masuk</button>

        <button type="button" class="adm-textbtn" id="admCloseLogin">← Kembali ke website</button>
      </form>
    </section>

    <div class="adm-shell" id="admShell" hidden>
      <aside class="adm-side">
        <div class="adm-side-brand">
          <span class="adm-side-mark"><svg><use href="#i-bolt"></use></svg></span>
          <div><strong>PERKASA</strong><small>Admin Panel</small></div>
        </div>
        <div class="adm-user" id="admUserCard"></div>
        <nav class="adm-nav" id="admNav"></nav>
        <div class="adm-side-foot">
          <button type="button" class="adm-side-btn" id="admLogout">Keluar</button>
          <button type="button" class="adm-side-btn primary" id="admClose">Tutup Panel</button>
        </div>
      </aside>
      <main class="adm-main">
        <header class="adm-top">
          <div><span class="adm-kicker" id="admKicker">Superadmin</span><h1 id="admTitle">Ringkasan</h1></div>
          <a href="#/beranda" class="adm-preview" id="admPreview">Lihat Website ↗</a>
        </header>
        <div class="adm-body" id="admBody"></div>
      </main>
    </div>`;
  document.body.appendChild(overlay);

  /* ---------------- Login & navigasi ---------------- */
  let activeSection = "ringkasan";

  async function fetchMe() {
    try {
      const me = await api("/me");
      CURRENT_USER = { id: me.id, username: me.username, role: me.role };
      return me;
    } catch (e) {
      CURRENT_USER = null;
      return null;
    }
  }

  const ROLE_LABELS = { superadmin: "Superadmin", staff: "Staff Pendaftaran", pelatih: "Pelatih" };
  const ROLE_SHORT = { superadmin: "SA", staff: "SP", pelatih: "PL" };
  const roleLabel = (role) => ROLE_LABELS[role] || "Staff";
  const isSuperadmin = () => !!(CURRENT_USER && CURRENT_USER.role === "superadmin");
  const canAccess = (section) => !!(CURRENT_USER && (!section.roles || section.roles.includes(CURRENT_USER.role)));

  async function openAdmin() {
    overlay.hidden = false;
    document.body.classList.add("adm-open");
    const me = await fetchMe();
    if (me) showShell(); else showLogin();
  }
  function closeAdmin() {
    overlay.hidden = true;
    document.body.classList.remove("adm-open");
  }
  function showLogin() {
    $("admLogin").hidden = false;
    $("admShell").hidden = true;
    $("admLoginError").hidden = true;
    setTimeout(() => $("admUser").focus(), 60);
  }
  function showShell() {
    $("admLogin").hidden = true;
    $("admShell").hidden = false;
    const current = SECTIONS.find((s) => s.id === activeSection);
    if (current && !canAccess(current)) activeSection = "ringkasan";
    renderNav();
    renderSection(activeSection);
  }

  $("admLoginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const u = $("admUser").value.trim();
    const p = $("admPass").value;
    const btn = e.target.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;
    try {
      const me = await api("/login", { method: "POST", body: { username: u, password: p } });
      CURRENT_USER = { id: me.id, username: me.username, role: me.role };
      $("admLoginError").hidden = true;
      $("admPass").value = "";
      await loadContent();
      showShell();
    } catch (err) {
      $("admLoginError").textContent = err.message;
      $("admLoginError").hidden = false;
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  $("admCloseLogin").addEventListener("click", closeAdmin);
  $("admClose").addEventListener("click", closeAdmin);
  $("admPreview").addEventListener("click", closeAdmin);
  $("admLogout").addEventListener("click", async () => {
    try { await api("/logout", { method: "POST" }); } catch (e) { /* abaikan */ }
    CURRENT_USER = null;
    showLogin();
  });

  const ALL_ROLES = ["superadmin", "staff", "pelatih"];
  const CONTENT_ROLES = ["superadmin"];
  const SECTIONS = [
    { id: "ringkasan", label: "Ringkasan", icon: "i-star", group: "Umum", roles: ALL_ROLES, render: renderDashboard },
    { id: "profil", label: "Profil Website", icon: "i-star", group: "Konten", roles: CONTENT_ROLES, render: renderProfilSection },
    { id: "cabang", label: "Cabang Bela Diri", icon: "i-fist", group: "Konten", roles: CONTENT_ROLES, render: () => renderCollection("cabang") },
    { id: "program", label: "Program Latihan", icon: "i-users", group: "Konten", roles: CONTENT_ROLES, render: () => renderCollection("program") },
    { id: "pelatih", label: "Tim Pelatih", icon: "i-award", group: "Konten", roles: CONTENT_ROLES, render: () => renderCollection("pelatih") },
    { id: "jadwal", label: "Jadwal Latihan", icon: "i-clock", group: "Konten", roles: ["superadmin", "pelatih"], render: () => renderCollection("jadwal") },
    { id: "testimoni", label: "Testimoni", icon: "i-quote", group: "Konten", roles: CONTENT_ROLES, render: () => renderCollection("testimoni") },
    { id: "agenda", label: "Agenda & Event", icon: "i-calendar", group: "Konten", roles: CONTENT_ROLES, render: () => renderCollection("agenda") },
    { id: "faq", label: "FAQ", icon: "i-chat", group: "Konten", roles: CONTENT_ROLES, render: () => renderCollection("faq") },
    { id: "prestasi", label: "Prestasi Klub", icon: "i-award", group: "Konten", roles: CONTENT_ROLES, render: () => renderCollection("prestasi") },
    { id: "galeri", label: "Galeri Foto", icon: "i-award", group: "Konten", roles: CONTENT_ROLES, render: () => renderCollection("galeri") },
    { id: "pengumuman", label: "Pengumuman", icon: "i-calendar", group: "Konten", roles: CONTENT_ROLES, render: () => renderCollection("pengumuman") },
    { id: "konsultasi", label: "Pesan Konsultasi", icon: "i-chat", group: "Operasional", roles: ["superadmin", "staff"], render: () => renderCollection("konsultasi") },
    { id: "anggota", label: "Akun Anggota", icon: "i-users", group: "Anggota", roles: ["superadmin", "staff"], render: renderAnggotaSection },
    { id: "materi", label: "Materi Anggota", icon: "i-star", group: "Anggota", roles: CONTENT_ROLES, render: () => renderCollection("materi") },
    { id: "jadwalBayar", label: "Jadwal Pembayaran", icon: "i-clock", group: "Anggota", roles: CONTENT_ROLES, render: () => renderCollection("jadwalBayar") },
    { id: "pemasukan", label: "Pemasukan", icon: "i-award", group: "Keuangan", roles: ["superadmin", "staff"], render: () => renderCollection("pemasukan") },
    { id: "pengeluaran", label: "Pengeluaran", icon: "i-arrow", group: "Keuangan", roles: ["superadmin", "staff"], render: () => renderCollection("pengeluaran") },
    { id: "pendaftar", label: "Pendaftar", icon: "i-users", group: "Operasional", roles: ["superadmin", "staff"], render: renderPendaftarSection },
    { id: "akun", label: "Akun Saya", icon: "i-check", group: "Sistem", roles: ALL_ROLES, render: renderAkunSection },
    { id: "admins", label: "Admin & Akses", icon: "i-users", group: "Sistem", roles: ["superadmin"], render: renderAdminsSection },
    { id: "data", label: "Data & Backup", icon: "i-arrow", group: "Sistem", roles: CONTENT_ROLES, render: renderDataSection },
  ];

  function renderNav() {
    const visible = SECTIONS.filter(canAccess);
    const groups = [...new Set(visible.map((s) => s.group))];
    $("admNav").innerHTML = groups.map((g) => `
      <div class="adm-nav-group">
        <span class="adm-nav-label">${esc(g)}</span>
        ${visible.filter((s) => s.group === g).map((s) => `
          <button type="button" class="adm-nav-item ${s.id === activeSection ? "active" : ""}" data-sec="${s.id}">
            <svg><use href="#${s.icon}"></use></svg><span>${esc(s.label)}</span>
          </button>`).join("")}
      </div>`).join("");

    const card = $("admUserCard");
    if (card && CURRENT_USER) {
      card.innerHTML = `
        <div class="adm-user-avatar">${esc(CURRENT_USER.username.slice(0, 2).toUpperCase())}</div>
        <div class="adm-user-info">
          <strong>${esc(CURRENT_USER.username)}</strong>
          <span class="adm-role ${CURRENT_USER.role}">${roleLabel(CURRENT_USER.role)}</span>
        </div>`;
    }

    $("admNav").querySelectorAll("[data-sec]").forEach((b) => {
      b.addEventListener("click", () => {
        activeSection = b.dataset.sec;
        renderNav();
        renderSection(activeSection);
      });
    });
  }

  function renderSection(id) {
    const sec = SECTIONS.find((s) => s.id === id) || SECTIONS[0];
    if (!canAccess(sec)) return renderSection("ringkasan");
    $("admTitle").textContent = sec.label;
    $("admKicker").textContent = roleLabel(CURRENT_USER ? CURRENT_USER.role : "staff");
    $("admBody").scrollTop = 0;
    sec.render();
  }

  /* ---------------- Ringkasan ---------------- */
  function goToSection(id) {
    const target = SECTIONS.find((s) => s.id === id);
    if (!target || !canAccess(target)) return;
    activeSection = id;
    renderNav();
    renderSection(id);
  }

  function renderDashboard() {
    const lokasiCount = cabangList.reduce((n, c) => n + (c.lokasi || []).length, 0);
    const cards = [
      { label: "Cabang Bela Diri", value: cabangList.length, icon: "i-fist", target: "cabang" },
      { label: "Lokasi Latihan", value: lokasiCount, icon: "i-pin", target: "cabang" },
      { label: "Program", value: programList.length, icon: "i-users", target: "program" },
      { label: "Pelatih", value: pelatihList.length, icon: "i-award", target: "pelatih" },
      { label: "Jadwal", value: jadwalList.length, icon: "i-clock", target: "jadwal" },
      { label: "Testimoni", value: testimoniList.length, icon: "i-quote", target: "testimoni" },
    ].filter((c) => { const s = SECTIONS.find((x) => x.id === c.target); return s && canAccess(s); });

    const quick = [
      { id: "profil", label: "Edit Profil Website", primary: true },
      { id: "jadwal", label: "Atur Jadwal" },
      { id: "pendaftar", label: "Lihat Pendaftar" },
      { id: "cabang", label: "Kelola Cabang" },
      { id: "data", label: "Backup Data" },
    ].filter((q) => { const s = SECTIONS.find((x) => x.id === q.id); return s && canAccess(s); });

    const roleNotes = {
      superadmin: "Sebagai superadmin, kamu punya akses penuh termasuk mengatur akun admin lain.",
      staff: "Sebagai staff pendaftaran, kamu bisa memproses data pendaftar di menu Pendaftar.",
      pelatih: "Sebagai pelatih, kamu bisa mengatur jadwal latihan di menu Jadwal.",
    };
    const role = CURRENT_USER ? CURRENT_USER.role : "staff";

    $("admBody").innerHTML = `
      <div class="adm-toolbar">
        <div>
          <h2>Ringkasan</h2>
          <p>Selamat datang, ${esc(CURRENT_USER ? CURRENT_USER.username : "admin")}. ${role === "pelatih" ? "Atur jadwal latihan dari sini." : role === "staff" ? "Proses pendaftar dari sini." : "Kelola konten website dari satu tempat."}</p>
        </div>
        <a class="btn btn-ghost btn-sm" href="#/beranda" id="admDashPreview">Lihat Website ↗</a>
      </div>
      ${cards.length ? `<div class="adm-stats">
        ${cards.map((c) => `
          <button type="button" class="adm-stat-card" data-goto="${c.target}">
            <span class="adm-stat-icon"><svg><use href="#${c.icon}"></use></svg></span>
            <strong>${c.value}</strong>
            <span>${esc(c.label)}</span>
          </button>`).join("")}
      </div>` : ""}
      <div class="adm-note" style="margin-top:24px">
        Semua perubahan langsung tampil di website dan tersimpan di server.
        ${roleNotes[role] || ""}
      </div>
      ${quick.length ? `<div class="adm-quick">
        ${quick.map((q) => `<button type="button" class="btn ${q.primary ? "btn-primary" : "btn-ghost"} btn-sm" data-goto="${q.id}">${esc(q.label)}</button>`).join("")}
      </div>` : ""}
      <div id="admFinance" class="adm-stats" style="margin-top:24px"></div>`;
    if (canAccess({ roles: ["superadmin", "staff"] })) {
      Promise.all([api("/finance"), api("/analytics").catch(() => ({}))]).then(([f, a]) => {
        const box = $("admFinance");
        if (!box) return;
        box.innerHTML = [
          { label: "Kunjungan", value: a.total || 0, target: "ringkasan" },
          { label: "Belum Bayar", value: f.belumBayar, target: "pendaftar" },
          { label: "Sudah Bayar", value: f.sudahBayar, target: "pendaftar" },
          { label: "Total Pendaftar", value: rupiah(f.totalPendaftar), target: "pendaftar" },
          { label: "Pemasukan", value: rupiah(f.totalPemasukan), target: "pemasukan" },
          { label: "Pengeluaran", value: rupiah(f.totalPengeluaran), target: "pengeluaran" },
          { label: "Saldo", value: rupiah(f.saldo), target: "pemasukan" },
        ].map((c) => `<button type="button" class="adm-stat-card" data-goto="${c.target}"><strong>${c.value}</strong><span>${c.label}</span></button>`).join("");
        box.querySelectorAll("[data-goto]").forEach((b) => b.addEventListener("click", () => goToSection(b.dataset.goto)));
      }).catch(() => {});
    }
    $("admBody").querySelectorAll("[data-goto]").forEach((b) => b.addEventListener("click", () => goToSection(b.dataset.goto)));
    const preview = $("admDashPreview");
    if (preview) preview.addEventListener("click", closeAdmin);
  }

  /* ---------------- Pendaftar ---------------- */
  const REG_STATUS = [
    { value: "baru", label: "Baru" },
    { value: "diproses", label: "Diproses" },
    { value: "selesai", label: "Selesai" },
  ];
  const REG_PAY = [
    { value: "belum", label: "Belum Bayar" },
    { value: "sudah", label: "Sudah Bayar" },
  ];
  let regFilter = "semua";
  let payFilter = "semua";
  const regStatusLabel = (s) => (REG_STATUS.find((x) => x.value === s) || {}).label || s || "Baru";
  const payLabel = (s) => (REG_PAY.find((x) => x.value === s) || {}).label || "Belum Bayar";
  const rupiah = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");
  const formatDate = (iso) => {
    if (!iso) return "-";
    try { return new Date(iso).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }); }
    catch (e) { return iso; }
  };

  function renderAnggotaSection() {
    $("admBody").innerHTML = `<div class="adm-loading">Memuat anggota…</div>`;
    Promise.all([api("/members"), api("/member-resets").catch(() => [])]).then(([list, resets]) => {
      $("admBody").innerHTML = `
        <div class="adm-toolbar"><div><h2>Anggota <span class="adm-count">${list.length}</span></h2><p>Akun anggota dibuat setelah pendaftar dinyatakan sudah membayar.</p></div></div>
        <form class="adm-form" id="admMemberForm" style="margin-bottom:20px">
          <div class="adm-form-grid">
            ${renderField({ key: "nama", label: "Nama Anggota", type: "text" }, {})}
            ${renderField({ key: "email", label: "Email", type: "text" }, {})}
            ${renderField({ key: "telepon", label: "WhatsApp", type: "text" }, {})}
            ${renderField({ key: "cabangId", label: "Cabang", type: "select", options: () => cabangList.map(c => ({ value: c.id, label: c.nama })) }, {})}
            ${renderField({ key: "username", label: "Username", type: "text" }, {})}
            ${renderField({ key: "password", label: "Password", type: "password", hint: "Minimal 8 karakter." }, {})}
          </div>
          <div class="adm-form-actions"><button type="submit" class="btn btn-primary btn-sm">Buat Akun Anggota</button></div>
        </form>
        ${resets.length ? `<div class="adm-note" style="margin-bottom:18px"><strong>Token reset aktif:</strong><br>${resets.map(r => `${esc(r.username)} → <code>${esc(r.token)}</code> (${esc(r.expires.slice(0,10))})`).join("<br>")}</div>` : ""}
        <div class="adm-list">
          ${list.length ? list.map(m => `
            <div class="adm-row">
              <div class="adm-row-idx">${esc((m.nama || "?").slice(0, 2).toUpperCase())}</div>
              <div class="adm-row-main"><strong>${esc(m.nama)} <span class="adm-badge">${esc(m.username)}</span></strong><small>${esc((cabangList.find(c => c.id === m.cabangId) || {}).nama || m.cabangId)} · ${esc(m.email || "-")}</small></div>
            </div>`).join("") : `<div class="adm-empty">Belum ada akun anggota.</div>`}
        </div>`;
      const form = $("admMemberForm");
      form.elements.cabangId.value = cabangList[0] ? cabangList[0].id : "";
      form.addEventListener("submit", async (ev) => {
        ev.preventDefault();
        const body = {};
        ["nama", "email", "telepon", "cabangId", "username", "password"].forEach(k => { body[k] = form.elements[k].value.trim(); });
        try {
          await api("/members", { method: "POST", body });
          toast("Akun anggota dibuat.");
          renderAnggotaSection();
        } catch (err) { toast(err.message); }
      });
    }).catch((err) => { $("admBody").innerHTML = `<div class="adm-empty">${esc(err.message)}</div>`; });
  }

  function renderPendaftarSection() {
    $("admBody").innerHTML = `<div class="adm-loading">Memuat pendaftar…</div>`;
    api("/registrations")
      .then((list) => renderPendaftarList(list))
      .catch((err) => { $("admBody").innerHTML = `<div class="adm-empty">${esc(err.message)}</div>`; });
  }

  function renderPendaftarList(list) {
    const filtered = list.filter((r) =>
      (regFilter === "semua" || r.status === regFilter) &&
      (payFilter === "semua" || r.statusBayar === payFilter)
    );
    const counts = { semua: list.length };
    REG_STATUS.forEach((s) => { counts[s.value] = list.filter((r) => r.status === s.value).length; });
    const totalSudah = list.filter((r) => r.statusBayar === "sudah").reduce((n, r) => n + (Number(r.nominal) || 0), 0);
    $("admBody").innerHTML = `
      <div class="adm-toolbar">
        <div><h2>Pendaftar <span class="adm-count">${list.length}</span></h2><p>Sudah bayar: <b>${list.filter((r) => r.statusBayar === "sudah").length}</b> · Belum bayar: <b>${list.filter((r) => r.statusBayar !== "sudah").length}</b> · Total: <b>${rupiah(totalSudah)}</b></p></div>
        <button type="button" class="btn btn-ghost btn-sm" id="admExportCsv">Unduh CSV</button>
      </div>
      <div class="adm-chips">
        ${[["semua", "Semua"], ...REG_STATUS.map((s) => [s.value, s.label])].map(([value, label]) => `
          <button type="button" class="adm-chip ${regFilter === value ? "active" : ""}" data-reg-filter="${value}">${label} <b>${counts[value] || 0}</b></button>`).join("")}
      </div>
      <div class="adm-chips">
        ${[["semua", "Semua Pembayaran"], ...REG_PAY.map((s) => [s.value, s.label])].map(([value, label]) => `
          <button type="button" class="adm-chip ${payFilter === value ? "active" : ""}" data-pay-filter="${value}">${label}</button>`).join("")}
      </div>
      <div class="adm-list">
        ${filtered.length ? filtered.map((r) => `
          <div class="adm-row">
            <div class="adm-row-idx">${esc((r.nama || "?").slice(0, 2).toUpperCase())}</div>
            <div class="adm-row-main">
              <strong>${esc(r.nama)} <span class="adm-badge reg-${esc(r.status)}">${esc(regStatusLabel(r.status))}</span> <span class="adm-badge ${r.statusBayar === "sudah" ? "reg-selesai" : "reg-baru"}">${esc(payLabel(r.statusBayar))}</span></strong>
              <small>${esc(r.cabangNama || r.cabangId)} · ${esc(r.lokasi)} · ${rupiah(r.nominal)} · ${formatDate(r.createdAt)}</small>
            </div>
            <div class="adm-row-actions">
              <button type="button" class="adm-mini" data-reg-view="${r.id}">Detail</button>
              <button type="button" class="adm-mini danger" data-reg-del="${r.id}">Hapus</button>
            </div>
          </div>`).join("") : `<div class="adm-empty">Belum ada pendaftar${regFilter !== "semua" ? " dengan status ini" : ""}.</div>`}
      </div>`;

    $("admBody").querySelectorAll("[data-reg-filter]").forEach((b) =>
      b.addEventListener("click", () => { regFilter = b.dataset.regFilter; renderPendaftarList(list); }));
    $("admBody").querySelectorAll("[data-pay-filter]").forEach((b) =>
      b.addEventListener("click", () => { payFilter = b.dataset.payFilter; renderPendaftarList(list); }));
    $("admBody").querySelectorAll("[data-reg-view]").forEach((b) =>
      b.addEventListener("click", () => renderPendaftarDetail(list.find((r) => r.id === b.dataset.regView))));
    $("admBody").querySelectorAll("[data-reg-del]").forEach((b) =>
      b.addEventListener("click", () => deleteRegistration(b.dataset.regDel)));
    $("admExportCsv").addEventListener("click", () => exportRegistrationsCsv(list));
  }

  function renderPendaftarDetail(reg) {
    if (!reg) return renderPendaftarSection();
    const info = [
      ["Email", reg.email],
      ["WhatsApp", reg.telepon],
      ["Usia", `${reg.usia} tahun`],
      ["Program", reg.program || "-"],
      ["Cabang", reg.cabangNama || reg.cabangId],
      ["Lokasi", reg.lokasi],
      ["Status Bayar", payLabel(reg.statusBayar)],
      ["Nominal", rupiah(reg.nominal)],
      ["Tanggal Bayar", reg.tanggalBayar || "-"],
      ["Waktu Daftar", formatDate(reg.createdAt)],
    ];
    $("admBody").innerHTML = `
      <div class="adm-toolbar">
        <div>
          <button type="button" class="adm-back" id="admBackReg">← Kembali ke daftar</button>
          <h2>${esc(reg.nama)}</h2>
          <p>${formatDate(reg.createdAt)}</p>
        </div>
        <div class="adm-form-actions">
          ${!reg.memberId ? `<button type="button" class="btn btn-ghost btn-sm" id="admActivateReg">Buat Akun Anggota</button>` : ""}
          <button type="button" class="btn btn-primary btn-sm" id="admSaveReg">Simpan</button>
        </div>
      </div>
      <div class="adm-reg-grid">
        ${info.map(([label, value]) => `<div class="adm-reg-item"><small>${esc(label)}</small><strong>${esc(value || "-")}</strong></div>`).join("")}
      </div>
      ${reg.catatan ? `<div class="adm-note" style="margin-top:18px"><strong>Catatan pendaftar:</strong> ${esc(reg.catatan)}</div>` : ""}
      <form class="adm-form" id="admRegForm" style="margin-top:18px">
        ${renderField({ key: "status", label: "Status", type: "select", options: REG_STATUS }, reg)}
        ${renderField({ key: "statusBayar", label: "Status Bayar", type: "select", options: REG_PAY }, reg)}
        ${renderField({ key: "nominal", label: "Nominal (Rp)", type: "number", min: 0 }, reg)}
        ${renderField({ key: "tanggalBayar", label: "Tanggal Bayar", type: "text", placeholder: "YYYY-MM-DD" }, reg)}
        ${renderField({ key: "catatanAdmin", label: "Catatan Admin", type: "textarea", wide: true, hint: "Contoh: sudah dihubungi via WhatsApp." }, reg)}
      </form>
      <a class="btn btn-ghost btn-sm" id="admWaLink" target="_blank" rel="noopener" hidden style="margin-top:14px">Kirim WA Konfirmasi ↗</a>`;

    $("admBackReg").addEventListener("click", renderPendaftarSection);
    const activate = $("admActivateReg");
    if (activate) activate.addEventListener("click", async () => {
      if (!window.confirm("Buat akun anggota untuk pendaftar ini?")) return;
      try {
        const res = await api(`/registrations/${reg.id}/activate`, { method: "POST" });
        window.alert(`Akun anggota dibuat.\nUsername: ${res.username}\nPassword: ${res.password}\n\nSampaikan kredensial ini ke anggota.`);
        if (res.whatsappUrl) {
          const link = $("admWaLink");
          if (link) { link.href = res.whatsappUrl; link.hidden = false; }
        } else renderPendaftarSection();
      } catch (err) { toast(err.message); }
    });
    $("admSaveReg").addEventListener("click", async () => {
      const f = $("admRegForm");
      try {
        const res = await api(`/registrations/${reg.id}`, {
          method: "PATCH",
          body: {
            status: f.elements.status.value,
            statusBayar: f.elements.statusBayar.value,
            nominal: Number(f.elements.nominal.value),
            tanggalBayar: f.elements.tanggalBayar.value.trim(),
            catatanAdmin: f.elements.catatanAdmin.value.trim(),
          },
        });
        toast("Data pendaftar disimpan.");
        if (res.whatsappUrl) {
          const link = $("admWaLink");
          if (link) { link.href = res.whatsappUrl; link.hidden = false; }
        } else renderPendaftarSection();
      } catch (err) {
        toast(err.message);
      }
    });
  }

  async function deleteRegistration(id) {
    if (!window.confirm("Hapus data pendaftar ini?")) return;
    try {
      await api(`/registrations/${id}`, { method: "DELETE" });
      toast("Pendaftar dihapus.");
      renderPendaftarSection();
    } catch (err) {
      toast(err.message);
    }
  }

  function exportRegistrationsCsv(list) {
    const cols = ["createdAt", "nama", "email", "telepon", "usia", "program", "cabangNama", "lokasi", "status", "statusBayar", "nominal", "tanggalBayar", "catatan", "catatanAdmin"];
    const rows = [cols.join(",")].concat(list.map((r) => cols.map((c) => `"${String(r[c] ?? "").replace(/"/g, '""')}"`).join(",")));
    const blob = new Blob(["\ufeff" + rows.join("\r\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "pendaftar-perkasa.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(a.href);
  }

  /* ---------------- Admin & akses ---------------- */
  function renderAdminsSection() {
    $("admBody").innerHTML = `<div class="adm-loading">Memuat daftar admin…</div>`;
    api("/admins").then((list) => {
      $("admBody").innerHTML = `
        <div class="adm-toolbar">
          <div>
            <h2>Admin &amp; Akses <span class="adm-count">${list.length}</span></h2>
            <p>Superadmin bisa mengelola semua admin. Editor hanya bisa mengedit konten dan akunnya sendiri.</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="admAddAdmin">+ Tambah Admin</button>
        </div>
        <div class="adm-list">
          ${list.map((a) => `
            <div class="adm-row">
              <div class="adm-row-idx">${ROLE_SHORT[a.role] || "SP"}</div>
              <div class="adm-row-main">
                <strong>${esc(a.username)} ${CURRENT_USER && a.id === CURRENT_USER.id ? '<span class="adm-badge">Anda</span>' : ""}</strong>
                <small>${roleLabel(a.role)}${a.createdAt ? ` · dibuat ${new Date(a.createdAt).toLocaleDateString("id-ID")}` : ""}</small>
              </div>
              <div class="adm-row-actions">
                <button type="button" class="adm-mini" data-admin-edit="${a.id}">Edit</button>
                ${CURRENT_USER && a.id === CURRENT_USER.id ? "" : `<button type="button" class="adm-mini danger" data-admin-del="${a.id}">Hapus</button>`}
              </div>
            </div>`).join("")}
        </div>`;
      $("admAddAdmin").addEventListener("click", () => renderAdminForm(null));
      $("admBody").querySelectorAll("[data-admin-edit]").forEach((b) =>
        b.addEventListener("click", () => renderAdminForm(list.find((a) => a.id === b.dataset.adminEdit))));
      $("admBody").querySelectorAll("[data-admin-del]").forEach((b) =>
        b.addEventListener("click", () => deleteAdmin(b.dataset.adminDel)));
    }).catch((err) => {
      $("admBody").innerHTML = `<div class="adm-empty">${esc(err.message)}</div>`;
    });
  }

  function renderAdminForm(admin) {
    const isNew = !admin;
    $("admBody").innerHTML = `
      <div class="adm-toolbar">
        <div>
          <button type="button" class="adm-back" id="admBackAdmin">← Kembali ke daftar admin</button>
          <h2>${isNew ? "Tambah Admin" : "Edit Admin"}</h2>
          <p>${isNew ? "Buat akun baru untuk mengelola website." : esc(admin.username)}</p>
        </div>
        <div class="adm-form-actions">
          <button type="button" class="btn btn-ghost btn-sm" id="admCancelAdmin">Batal</button>
          <button type="button" class="btn btn-primary btn-sm" id="admSaveAdmin">Simpan</button>
        </div>
      </div>
      <form class="adm-form" id="admAdminForm" novalidate>
        ${renderField({ key: "username", label: "Username", type: "text" }, admin || { username: "" })}
        ${renderField({ key: "role", label: "Peran", type: "select", options: [{ value: "staff", label: "Staff Pendaftaran (hanya pendaftar)" }, { value: "pelatih", label: "Pelatih (hanya jadwal)" }, { value: "superadmin", label: "Superadmin (akses penuh)" }] }, admin || { role: "staff" })}
        ${renderField({ key: "password", label: isNew ? "Password" : "Password Baru", type: "password", hint: isNew ? "Minimal 8 karakter." : "Kosongkan jika tidak diganti." }, { password: "" })}
      </form>`;

    $("admBackAdmin").addEventListener("click", renderAdminsSection);
    $("admCancelAdmin").addEventListener("click", renderAdminsSection);
    $("admSaveAdmin").addEventListener("click", async () => {
      const formEl = $("admAdminForm");
      const username = formEl.elements.username.value.trim();
      const role = formEl.elements.role.value;
      const password = formEl.elements.password.value;
      if (!username) return toast("Username tidak boleh kosong.");
      if (isNew && password.length < 8) return toast("Password minimal 8 karakter.");
      if (!isNew && password && password.length < 8) return toast("Password baru minimal 8 karakter.");
      try {
        if (isNew) {
          await api("/admins", { method: "POST", body: { username, role, password } });
        } else {
          await api(`/admins/${admin.id}`, { method: "PUT", body: { username, role, password: password || undefined } });
        }
        if (admin && CURRENT_USER && admin.id === CURRENT_USER.id) await fetchMe();
        toast("Admin disimpan.");
        renderAdminsSection();
        renderNav();
      } catch (err) {
        toast(err.message);
      }
    });
  }

  async function deleteAdmin(id) {
    if (!window.confirm("Hapus akun admin ini?")) return;
    try {
      await api(`/admins/${id}`, { method: "DELETE" });
      toast("Admin dihapus.");
      renderAdminsSection();
    } catch (err) {
      toast(err.message);
    }
  }

  /* ---------------- Editor koleksi ---------------- */
  function renderCollection(key, query = "") {
    const cfg = COLLECTIONS[key];
    const items = cfg.get();
    const q = query.trim().toLowerCase();
    const pairs = items.map((it, i) => ({ it, i })).filter(({ it }) =>
      !q || JSON.stringify(it).toLowerCase().includes(q));
    $("admBody").innerHTML = `
      <div class="adm-toolbar">
        <div>
          <h2>${esc(cfg.label)} <span class="adm-count">${items.length}</span></h2>
          <p>${esc(cfg.desc)}</p>
        </div>
        <div class="adm-toolbar-actions">
          <input type="search" id="admSearch" class="adm-search" placeholder="Cari ${esc(cfg.label)}..." value="${esc(query)}">
          <button type="button" class="btn btn-primary btn-sm" id="admAdd">+ Tambah ${esc(cfg.singular)}</button>
        </div>
      </div>
      <div class="adm-list">
        ${pairs.length ? pairs.map(({ it, i }) => `
          <div class="adm-row">
            <div class="adm-row-idx">${String(i + 1).padStart(2, "0")}</div>
            <div class="adm-row-main">
              <strong>${esc(cfg.title(it))}</strong>
              <small>${esc(cfg.meta ? cfg.meta(it) : "")}</small>
            </div>
            <div class="adm-row-actions">
              <button type="button" class="adm-mini" data-edit="${i}">Edit</button>
              <button type="button" class="adm-mini danger" data-del="${i}">Hapus</button>
            </div>
          </div>`).join("") : `<div class="adm-empty">${q ? "Tidak ada hasil pencarian." : `Belum ada data. Klik “Tambah ${esc(cfg.singular)}”.`}</div>`}
      </div>`;

    $("admAdd").addEventListener("click", () => renderItemForm(key, -1));
    $("admSearch").addEventListener("input", (e) => renderCollection(key, e.target.value));
    if (q) { const el = $("admSearch"); el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    $("admBody").querySelectorAll("[data-edit]").forEach((b) =>
      b.addEventListener("click", () => renderItemForm(key, Number(b.dataset.edit))));
    $("admBody").querySelectorAll("[data-del]").forEach((b) =>
      b.addEventListener("click", () => deleteItem(key, Number(b.dataset.del))));
  }

  async function deleteItem(key, index) {
    const cfg = COLLECTIONS[key];
    const items = cfg.get();
    const name = cfg.title(items[index]);
    if (!window.confirm(`Hapus ${cfg.singular} “${name}”?`)) return;
    const next = [...items];
    next.splice(index, 1);
    cfg.set(next);
    try {
      await saveContent();
    } catch (err) {
      cfg.set(items);
      toast(`Gagal menghapus: ${err.message}`);
      return;
    }
    refreshSite();
    renderCollection(key);
    toast(`${cfg.singular} dihapus.`);
  }

  function renderItemForm(key, index) {
    const cfg = COLLECTIONS[key];
    const isNew = index < 0;
    const items = cfg.get();
    const item = isNew ? cfg.blank() : clone(items[index]);

    $("admBody").innerHTML = `
      <div class="adm-toolbar">
        <div>
          <button type="button" class="adm-back" id="admBack">← Kembali ke daftar</button>
          <h2>${isNew ? "Tambah" : "Edit"} ${esc(cfg.singular)}</h2>
          <p>${isNew ? "Isi data berikut lalu simpan." : esc(cfg.title(item))}</p>
        </div>
        <div class="adm-form-actions">
          <button type="button" class="btn btn-ghost btn-sm" id="admCancel">Batal</button>
          <button type="button" class="btn btn-primary btn-sm" id="admSave">Simpan</button>
        </div>
      </div>
      <form class="adm-form" id="admForm" novalidate>
        ${cfg.fields.map((f) => renderField(f, item)).join("")}
      </form>`;

    $("admBack").addEventListener("click", () => renderCollection(key));
    $("admCancel").addEventListener("click", () => renderCollection(key));
    $("admSave").addEventListener("click", async () => {
      const next = collectFields(cfg.fields, $("admForm"), item);
      if (cfg.idFromTitle) {
        const others = items.filter((_, i) => i !== index);
        if (isNew) next.id = uniqueId(slugify(next.nama), others.map((o) => o.id));
        else if (!next.id) next.id = uniqueId(slugify(next.nama), others.map((o) => o.id));
      }
      if (cfg.titleKey && !String(cfg.title(next) || "").trim()) next[cfg.titleKey] = "Tanpa Nama";

      const list = [...items];
      if (isNew) list.push(next); else list[index] = next;
      cfg.set(list);
      try {
        await saveContent();
      } catch (err) {
        cfg.set(items);
        toast(`Gagal menyimpan: ${err.message}`);
        return;
      }
      refreshSite();
      renderCollection(key);
      toast(`${cfg.singular} disimpan.`);
    });

    bindLokasiEditor();
    bindImageFields();
    bindFileFields();
  }

  function bindImageFields() {
    document.querySelectorAll("[data-image-field]").forEach((field) => {
      const hidden = field.querySelector('input[type="hidden"]');
      const input = field.querySelector("[data-image-input]");
      const preview = field.querySelector(".adm-image-preview");
      const remove = field.querySelector("[data-image-remove]");
      input.addEventListener("change", () => {
        const file = input.files[0];
        if (!file) return;
        if (file.size > 3 * 1024 * 1024) {
          toast("Ukuran gambar maksimal 3 MB.");
          input.value = "";
          return;
        }
        const reader = new FileReader();
        reader.onload = async () => {
          const data = String(reader.result).split(",")[1] || "";
          preview.innerHTML = "<span>Mengunggah…</span>";
          try {
            const result = await api("/uploads", { method: "POST", body: { mime: file.type, data } });
            hidden.value = result.url;
            preview.innerHTML = `<img src="${esc(result.url)}" alt="">`;
            remove.hidden = false;
            toast("Gambar diunggah.");
          } catch (err) {
            preview.innerHTML = "<span>Gagal upload</span>";
            toast(err.message);
          }
        };
        reader.readAsDataURL(file);
      });
      remove.addEventListener("click", () => {
        hidden.value = "";
        preview.innerHTML = "<span>Belum ada gambar</span>";
        remove.hidden = true;
        input.value = "";
      });
    });
  }

  function bindFileFields() {
    document.querySelectorAll("[data-file-field]").forEach((field) => {
      const hidden = field.querySelector('input[type="hidden"]');
      const input = field.querySelector("[data-file-input]");
      const preview = field.querySelector(".adm-image-preview");
      const remove = field.querySelector("[data-file-remove]");
      input.addEventListener("change", () => {
        const file = input.files[0];
        if (!file) return;
        const isVideo = file.type.startsWith("video/");
        const maxSize = isVideo ? 50 * 1024 * 1024 : 10 * 1024 * 1024;
        if (file.size > maxSize) {
          toast(isVideo ? "Ukuran video maksimal 50 MB." : "Ukuran dokumen maksimal 10 MB.");
          input.value = "";
          return;
        }
        const reader = new FileReader();
        reader.onload = async () => {
          const data = String(reader.result).split(",")[1] || "";
          preview.innerHTML = "<span>Mengunggah…</span>";
          try {
            const result = await api("/uploads", { method: "POST", body: { mime: file.type, data } });
            hidden.value = result.url;
            preview.innerHTML = `<a href="${esc(result.url)}" target="_blank" rel="noopener">${esc(file.name)}</a>`;
            remove.hidden = false;
            toast("Dokumen diunggah.");
          } catch (err) {
            preview.innerHTML = "<span>Gagal upload</span>";
            toast(err.message);
          }
        };
        reader.readAsDataURL(file);
      });
      remove.addEventListener("click", () => {
        hidden.value = "";
        preview.innerHTML = "<span>Belum ada file</span>";
        remove.hidden = true;
        input.value = "";
      });
    });
  }

  function bindLokasiEditor() {
    const wrap = $("admLokasi");
    if (!wrap) return;
    $("admAddLokasi").addEventListener("click", () => {
      const holder = document.createElement("div");
      holder.innerHTML = lokasiRow({});
      wrap.appendChild(holder.firstElementChild);
    });
    wrap.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-remove-lokasi]");
      if (btn) btn.closest(".adm-lokasi-row").remove();
    });
  }

  /* ---------------- Field form ---------------- */
  function renderField(f, item) {
    const val = item ? item[f.key] : "";
    const hint = f.hint ? `<small class="adm-field-hint">${esc(f.hint)}</small>` : "";
    let control = "";

    if (f.type === "textarea") {
      control = `<textarea name="${f.key}" rows="${f.rows || 3}" placeholder="${esc(f.placeholder || "")}">${esc(val ?? "")}</textarea>`;
    } else if (f.type === "select") {
      const opts = typeof f.options === "function" ? f.options() : f.options;
      control = `<select name="${f.key}">${opts.map((o) => {
        const v = typeof o === "object" ? o.value : o;
        const l = typeof o === "object" ? o.label : o;
        return `<option value="${esc(v)}" ${String(val) === String(v) ? "selected" : ""}>${esc(l)}</option>`;
      }).join("")}</select>`;
    } else if (f.type === "tags" || f.type === "lines") {
      const text = (val || []).join(f.type === "tags" ? ", " : "\n");
      control = `<textarea name="${f.key}" rows="${f.type === "tags" ? 2 : 4}">${esc(text)}</textarea>`;
    } else if (f.type === "pairs") {
      const text = (val || []).map((o) => f.keys.map((k) => o[k] ?? "").join(" | ")).join("\n");
      control = `<textarea name="${f.key}" rows="4">${esc(text)}</textarea>`;
    } else if (f.type === "image") {
      return `<div class="adm-field adm-field-wide">
        <span>${esc(f.label)}</span>
        <div class="adm-image" data-image-field>
          <input type="hidden" name="${f.key}" value="${esc(val ?? "")}">
          <div class="adm-image-preview">${val ? `<img src="${esc(val)}" alt="">` : "<span>Belum ada gambar</span>"}</div>
          <div class="adm-image-actions">
            <label class="adm-file-btn">Pilih Gambar<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" data-image-input></label>
            <button type="button" class="adm-remove-row" data-image-remove ${val ? "" : "hidden"}>Hapus</button>
          </div>
          <small class="adm-field-hint">${esc(f.hint || "PNG/JPG/WebP/GIF, maks 3 MB.")}</small>
        </div>
      </div>`;
    } else if (f.type === "file") {
      const name = val ? String(val).split("/").pop() : "";
      return `<div class="adm-field adm-field-wide">
        <span>${esc(f.label)}</span>
        <div class="adm-image" data-file-field>
          <input type="hidden" name="${f.key}" value="${esc(val ?? "")}">
          <div class="adm-image-preview">${val ? `<a href="${esc(val)}" target="_blank" rel="noopener">${esc(name)}</a>` : "<span>Belum ada file</span>"}</div>
          <div class="adm-image-actions">
            <label class="adm-file-btn">Pilih File<input type="file" accept=".pdf,.doc,.docx,.mp4,.webm,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,video/mp4,video/webm" data-file-input></label>
            <button type="button" class="adm-remove-row" data-file-remove ${val ? "" : "hidden"}>Hapus</button>
          </div>
          <small class="adm-field-hint">${esc(f.hint || "PDF/Word maks 10 MB · Video maks 50 MB.")}</small>
        </div>
      </div>`;
    } else if (f.type === "lokasi") {
      return `<fieldset class="adm-field adm-field-wide adm-fieldset">
        <legend>${esc(f.label)}</legend>
        <div class="adm-lokasi" id="admLokasi">${(val || []).map((l) => lokasiRow(l)).join("")}</div>
        <button type="button" class="adm-add-row" id="admAddLokasi">+ Tambah Lokasi</button>
      </fieldset>`;
    } else {
      const inputType = f.type === "password" ? "password" : f.type === "number" ? "number" : "text";
      control = `<input type="${inputType}" name="${f.key}" value="${esc(val ?? "")}" placeholder="${esc(f.placeholder || "")}" ${f.min != null ? `min="${f.min}"` : ""} ${f.max != null ? `max="${f.max}"` : ""}>`;
    }

    return `<label class="adm-field ${f.wide ? "adm-field-wide" : ""}"><span>${esc(f.label)}</span>${control}${hint}</label>`;
  }

  function lokasiRow(l = {}) {
    return `<div class="adm-lokasi-row">
      <div class="adm-lokasi-grid">
        <label>Nama Lokasi<input data-lk="nama" value="${esc(l.nama || "")}" placeholder="Contoh: TK Tebet"></label>
        <label>Alamat<input data-lk="alamat" value="${esc(l.alamat || "")}" placeholder="Jl. ..."></label>
        <label>Keterangan<input data-lk="keterangan" value="${esc(l.keterangan || "")}" placeholder="Patokan, parkir, dll."></label>
      </div>
      <button type="button" class="adm-remove-row" data-remove-lokasi>Hapus</button>
    </div>`;
  }

  function collectFields(fields, formEl, base) {
    const out = { ...base };
    fields.forEach((f) => {
      if (f.type === "lokasi") {
        out[f.key] = [...formEl.querySelectorAll(".adm-lokasi-row")].map((row) => {
          const o = {};
          row.querySelectorAll("[data-lk]").forEach((inp) => { o[inp.dataset.lk] = inp.value.trim(); });
          return o;
        }).filter((l) => l.nama || l.alamat || l.keterangan);
        return;
      }
      const el = formEl.elements[f.key];
      if (!el) return;
      const raw = el.value;
      if (f.type === "tags") out[f.key] = raw.split(",").map((s) => s.trim()).filter(Boolean);
      else if (f.type === "lines") out[f.key] = raw.split("\n").map((s) => s.trim()).filter(Boolean);
      else if (f.type === "pairs") {
        out[f.key] = raw.split("\n").map((line) => {
          const parts = line.split("|").map((s) => s.trim());
          const o = {};
          f.keys.forEach((k, i) => { o[k] = parts[i] || ""; });
          return o;
        }).filter((o) => f.keys.some((k) => o[k]));
      } else if (f.type === "number") out[f.key] = raw === "" ? "" : Number(raw);
      else out[f.key] = raw.trim();
    });
    return out;
  }

  /* ---------------- Profil website ---------------- */
  const PROFIL_FIELDS = [
    { key: "brandName", label: "Nama Brand", type: "text" },
    { key: "brandSub", label: "Sub Brand", type: "text" },
    { key: "heroEyebrow", label: "Teks Eyebrow Hero", type: "text" },
    { key: "heroTitleMain", label: "Judul Hero (baris 1)", type: "text" },
    { key: "heroTitleAccent", label: "Judul Hero (baris 2, merah)", type: "text" },
    { key: "heroDesc", label: "Deskripsi Hero", type: "textarea", wide: true },
    { key: "logo", label: "Logo Klub", type: "image", wide: true, hint: "PNG/JPG/WebP/GIF, maks 3 MB. Menggantikan ikon petir di navbar, footer, emblem hero, dan panel admin." },
    { key: "tagline", label: "Tagline Footer", type: "textarea", wide: true },
    { key: "stats", label: "Statistik Hero", type: "pairs", keys: ["n", "l"], hint: "Satu per baris: angka | label" },
    { key: "address", label: "Alamat", type: "text" },
    { key: "whatsapp", label: "WhatsApp", type: "text" },
    { key: "email", label: "Email", type: "text" },
  ];

  function renderProfilSection() {
    $("admBody").innerHTML = `
      <div class="adm-toolbar">
        <div>
          <h2>Profil Website</h2>
          <p>Ubah identitas klub, teks halaman utama, statistik, dan kontak. Perubahan langsung tampil di website.</p>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="admProfilSave">Simpan Perubahan</button>
      </div>
      <form class="adm-form" id="admProfilForm" novalidate>
        ${PROFIL_FIELDS.map((f) => renderField(f, PROFIL)).join("")}
      </form>`;

    $("admProfilSave").addEventListener("click", async () => {
      const prev = PROFIL;
      PROFIL = collectFields(PROFIL_FIELDS, $("admProfilForm"), PROFIL);
      try {
        await saveContent();
      } catch (err) {
        PROFIL = prev;
        toast(`Gagal menyimpan: ${err.message}`);
        return;
      }
      refreshSite();
      renderProfilSection();
      toast("Profil website disimpan.");
    });
    bindImageFields();
    bindFileFields();
  }

  /* ---------------- Akun admin ---------------- */
  function renderAkunSection() {
    $("admBody").innerHTML = `
      <div class="adm-toolbar">
        <div><h2>Akun Superadmin</h2><p>Ubah username dan password login panel admin.</p></div>
        <button type="button" class="btn btn-primary btn-sm" id="admAkunSave">Simpan Akun</button>
      </div>
      <div class="adm-note">Login sebagai <strong>${esc(CURRENT_USER ? CURRENT_USER.username : "")}</strong> · peran <strong>${roleLabel(CURRENT_USER ? CURRENT_USER.role : "staff")}</strong>. Sesi login berlaku 8 jam.</div>
      <form class="adm-form" id="admAkunForm" novalidate>
        ${renderField({ key: "username", label: "Username", type: "text" }, { username: CURRENT_USER || "" })}
        ${renderField({ key: "currentPassword", label: "Password Saat Ini", type: "password", hint: "Wajib diisi untuk konfirmasi." }, { currentPassword: "" })}
        ${renderField({ key: "password", label: "Password Baru", type: "password", hint: "Minimal 8 karakter. Kosongkan jika tidak diganti." }, { password: "" })}
        ${renderField({ key: "confirm", label: "Ulangi Password Baru", type: "password" }, { confirm: "" })}
      </form>`;

    $("admAkunSave").addEventListener("click", async () => {
      const formEl = $("admAkunForm");
      const username = formEl.elements.username.value.trim();
      const currentPassword = formEl.elements.currentPassword.value;
      const pass = formEl.elements.password.value;
      const confirm = formEl.elements.confirm.value;
      if (!username) return toast("Username tidak boleh kosong.");
      if (!currentPassword) return toast("Masukkan password saat ini.");
      if (pass && pass.length < 8) return toast("Password baru minimal 8 karakter.");
      if (pass && pass !== confirm) return toast("Ulangi password tidak cocok.");
      try {
        const result = await api("/account", {
          method: "POST",
          body: { username, currentPassword, password: pass || undefined },
        });
        CURRENT_USER = { id: result.id, username: result.username, role: result.role };
        toast("Akun admin diperbarui.");
        renderAkunSection();
      } catch (err) {
        toast(err.message);
      }
    });
  }

  /* ---------------- Data & backup ---------------- */
  function renderDataSection() {
    $("admBody").innerHTML = `
      <div class="adm-toolbar">
        <div><h2>Data &amp; Backup</h2><p>Semua perubahan tersimpan di server (data/db.json).</p></div>
      </div>
      <div class="adm-note">Data website tersimpan di server, jadi bisa diakses dari perangkat lain. Backup JSON di bawah hanya berisi konten website (tanpa akun admin); file gambar di <code>data/uploads/</code> perlu disalin terpisah.</div>
      <div class="adm-form-actions" style="margin-bottom:16px">
        <button type="button" class="btn btn-ghost btn-sm" id="admCopy">Salin JSON</button>
        <button type="button" class="btn btn-ghost btn-sm" id="admDownload">Unduh Backup</button>
        <button type="button" class="btn btn-primary btn-sm" id="admImport">Impor dari Teks</button>
        <button type="button" class="btn btn-sm adm-danger-btn" id="admReset">Reset ke Default</button>
      </div>
      <textarea class="adm-json" id="admJson" spellcheck="false">${esc(JSON.stringify(buildBackup(), null, 2))}</textarea>`;

    $("admCopy").addEventListener("click", async () => {
      const text = $("admJson").value;
      try {
        await navigator.clipboard.writeText(text);
        toast("JSON disalin.");
      } catch (e) {
        $("admJson").select();
        document.execCommand("copy");
        toast("JSON disalin.");
      }
    });

    $("admDownload").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(buildBackup(), null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "perkasa-admin-backup.json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(a.href);
      toast("Backup diunduh.");
    });

    $("admImport").addEventListener("click", async () => {
      let data;
      try { data = JSON.parse($("admJson").value); }
      catch (e) { return toast("JSON tidak valid."); }
      if (!window.confirm("Terapkan data dari teks JSON ini? Perubahan saat ini akan ditimpa.")) return;
      const prev = buildBackup();
      applyContent(data);
      try {
        await saveContent();
      } catch (err) {
        applyContent(prev);
        toast(`Gagal mengimpor: ${err.message}`);
        return;
      }
      refreshSite();
      renderDataSection();
      toast("Backup berhasil diimpor.");
    });

    $("admReset").addEventListener("click", async () => {
      if (!window.confirm("Hapus semua perubahan dan kembali ke data awal?")) return;
      try {
        await api("/content/reset", { method: "POST" });
        await loadContent();
        renderDataSection();
        toast("Data dikembalikan ke default.");
      } catch (err) {
        toast(`Gagal reset: ${err.message}`);
      }
    });
  }

  /* ---------------- Toast ---------------- */
  let toastTimer;
  function toast(msg) {
    let el = $("admToast");
    if (!el) {
      el = document.createElement("div");
      el.id = "admToast";
      el.className = "adm-toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
  }

  /* ---------------- Trigger buka panel ---------------- */
  const adminOpen = $("adminOpen");
  if (adminOpen) adminOpen.addEventListener("click", (e) => { e.preventDefault(); openAdmin(); });
  if (location.hash === "#admin") openAdmin();
  window.addEventListener("hashchange", () => { if (location.hash === "#admin") openAdmin(); });
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "a") { e.preventDefault(); openAdmin(); }
    if (e.key === "Escape" && !overlay.hidden && modal.hidden) closeAdmin();
  });

  /* ---------------- Muat konten dari server ---------------- */
  loadContent().catch((err) => {
    console.warn("Gagal memuat konten dari server:", err);
  });
})();
