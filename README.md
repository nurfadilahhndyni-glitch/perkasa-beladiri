# SATRIA Martial Arts Club

Website club bela diri SATRIA lengkap dengan **panel superadmin** dan backend Node.js tanpa dependensi eksternal.

## Menjalankan

```bash
node server.js
# atau
npm start
```

Lalu buka **http://localhost:8080**.

> Butuh Node.js 18 atau lebih baru. Tidak perlu `npm install`.

## Akun admin

Saat pertama kali dijalankan, server membuat akun admin otomatis dan **mencetak username + password acak di terminal**. Simpan password itu, lalu ganti lewat menu **Akun Admin**.

Ingin menentukan sendiri? Set environment variable sebelum menjalankan pertama kali:

```powershell
$env:SATRIA_ADMIN_USER="superadmin"
$env:SATRIA_ADMIN_PASS="passwordku123"
node server.js
```

Cara masuk panel: link **Admin** di footer, URL `http://localhost:8080/#admin`, atau **Ctrl + Shift + A**.

## Fitur superadmin

- **Ringkasan** — statistik konten dan akses cepat
- **Profil Website** — nama brand, teks hero, statistik, tagline, alamat, WhatsApp, email, logo klub
- **Cabang Bela Diri** — CRUD cabang + lokasi latihan, foto, harga, pelatih, prestasi, syarat
- **Program, Pelatih, Jadwal, Testimoni, Agenda, FAQ, Prestasi** — CRUD lengkap (pelatih & testimoni bisa diberi foto)
- **Pendaftar** — data dari form pendaftaran website tersimpan di server; ubah status (baru/diproses/selesai), beri catatan, export CSV
- **Admin & Akses** — kelola akun admin dan perannya (khusus superadmin)
- **Akun Saya** — ganti username/password sendiri (wajib konfirmasi password lama)
- **Data & Backup** — export/import JSON dan reset ke data awal (khusus superadmin)

Semua perubahan disimpan di server (`data/db.json`) dan langsung tampil di website, sehingga bisa diakses dari perangkat lain.

## Peran admin

| Peran | Bisa |
|---|---|
| **Superadmin** | Semua fitur: konten, pendaftar, kelola admin, reset data |
| **Editor** | Edit konten website, upload gambar, kelola pendaftar, ubah akun sendiri |
| **Staff Pendaftaran** | Lihat/proses pendaftar (status, catatan, CSV), ubah akun sendiri |
| **Pelatih** | Atur jadwal latihan, ubah akun sendiri |

Hak akses juga ditegakkan di server: pelatih hanya bisa mengubah bagian jadwal, staff pendaftaran hanya bisa mengakses data pendaftar, dan hanya superadmin yang bisa mengelola admin atau reset data.

Gambar yang diunggah disimpan di `data/uploads/` dan otomatis tampil di website (logo, foto cabang, foto pelatih, foto testimoni).

## Pendaftaran anggota

Form pendaftaran di halaman utama mengirim data ke server (nama, kontak, usia, program, cabang, lokasi, catatan). Admin bisa melihatnya di menu **Pendaftar**, mengubah status (**baru → diproses → selesai**), menambah catatan internal, menghapus, atau mengunduh CSV. Data pendaftar disimpan di `data/db.json` (bagian `registrations`).

## Konfigurasi (environment variable)

| Variabel | Default | Keterangan |
|---|---|---|
| `PORT` | `8080` | Port server |
| `HOST` | `127.0.0.1` | Pakai `0.0.0.0` agar bisa diakses dari perangkat lain di jaringan |
| `SATRIA_DATA_DIR` | `./data` | Lokasi penyimpanan database |
| `SATRIA_ADMIN_USER` | `superadmin` | Username admin awal (hanya saat pertama kali) |
| `SATRIA_ADMIN_PASS` | acak | Password admin awal (hanya saat pertama kali) |
| `COOKIE_SECURE` | `0` | Set `1` jika website sudah memakai HTTPS |

## Struktur

```
satria-app/
├── public/            # frontend (HTML, CSS, JS)
│   ├── index.html
│   ├── styles.css
│   ├── script.js
│   ├── admin.js       # logika panel admin
│   └── admin.css
├── data/
│   ├── seed.json      # data awal website
│   ├── db.json        # database (dibuat otomatis, jangan dibagikan)
│   └── uploads/       # gambar hasil upload dari panel admin
├── tools/
│   ├── make-seed.js   # membuat seed.json dari data frontend
│   └── api-test.js    # uji API server
├── server.js
└── package.json
```

## Keamanan

- Password admin disimpan sebagai hash **scrypt** + salt, bukan teks asli
- Sesi login memakai cookie **HttpOnly + SameSite=Strict** (berlaku 8 jam)
- Hak akses dibedakan: **superadmin**, **staff pendaftaran**, dan **pelatih**
- Upload gambar divalidasi tipe & isinya (PNG/JPG/WebP/GIF, maks 3 MB)
- Ada pembatasan percobaan login (10x per 15 menit per IP)
- Header keamanan + Content Security Policy aktif
- Konten admin disajikan lewat API, file sensitif (`data/`, `server.js`) tidak bisa diakses dari web

Untuk dipakai publik: pasang di belakang **HTTPS**, set `COOKIE_SECURE=1`, dan ganti password admin. Untuk skala lebih besar, pertimbangkan multi-admin dengan hak akses dan backup database berkala.

## Menjalankan uji

```bash
node tools/api-test.js
```

## Catatan

- Jika `data/db.json` dihapus, akun admin dan semua perubahan akan dibuat ulang dari awal.
- Backup rutin lewat menu **Data & Backup**. Backup JSON berisi konten, bukan file gambar di `data/uploads/` — salin folder itu terpisah.
- Perubahan terakhir yang disimpan akan menang jika ada dua admin mengedit bersamaan.

## Deploy / Hosting

### 1. Variabel environment produksi
Salin `.env.example` sebagai acuan, lalu tetapkan di server/hosting:

```bash
NODE_ENV=production
PORT=8080
HOST=0.0.0.0
COOKIE_SECURE=1
TRUST_PROXY=1
SATRIA_ADMIN_USER=superadmin
SATRIA_ADMIN_PASS=password-kuat-minimal-8-karakter
SATRIA_DATA_DIR=./data
REG_MAX=20
REG_WINDOW_MS=600000
SATRIA_NOTIFY_WEBHOOK=
```

- `SATRIA_ADMIN_USER` / `SATRIA_ADMIN_PASS` **hanya dipakai saat `data/db.json` belum ada**. Dengan `NODE_ENV=production`, server akan menolak start jika password admin belum ditetapkan.
- `COOKIE_SECURE=1` wajib setelah HTTPS aktif.
- `TRUST_PROXY=1` agar IP klien terbaca dari `X-Forwarded-For` saat di belakang Nginx/Cloudflare.
- `SATRIA_NOTIFY_WEBHOOK` opsional; jika diisi, setiap pendaftaran baru dikirim sebagai JSON ke URL tersebut.

### 2. Jalankan dengan PM2
```bash
pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup
```
Lihat log: `pm2 logs satria-club`.

### 3. Reverse proxy + HTTPS
Gunakan `deploy/nginx.conf.example` sebagai contoh. Setelah HTTPS aktif, pastikan `COOKIE_SECURE=1` dan `TRUST_PROXY=1`.

### 4. Penyimpanan & backup
`data/db.json` dan `data/uploads/` harus berada di **persistent volume** agar tidak hilang saat redeploy. Jalankan backup berkala:

```bash
npm run backup
# atau
node tools/backup.js
```

Backup tersimpan di `backups/backup-<waktu>/` dan otomatis menyisakan 14 backup terakhir (`BACKUP_KEEP=n` untuk mengubah).

### 5. Catatan penting
- Sesi admin kini **disimpan di `data/db.json`** (token di-hash SHA-256), sehingga login bertahan setelah restart.
- `data/db.json` dan `data/uploads/` **tidak ikut ke git** (`.gitignore`) — tidak boleh dibagikan publik.
- Sandi admin sebaiknya diganti lewat menu **Akun Saya** setelah login pertama.
- Jalankan uji sebelum deploy: `npm test` (atau `node tools/api-test.js`).

### Sebelum go live
- Ganti data kontak contoh di **Profil Website**: nomor WhatsApp, email, dan alamat.
- Ganti password admin bawaan (`superadmin` / `password`) lewat **Akun Saya** atau env `SATRIA_ADMIN_PASS`.
- Unggah foto asli (pelatih, galeri, prestasi, logo) lewat panel admin.
- Pastikan `COOKIE_SECURE=1`, `HOST=0.0.0.0`, dan volume `data/` persisten di hosting.
- Push commit terbaru ke GitHub sebelum deploy.
- Ganti domain contoh `perkasaclub.id` di `index.html` (canonical, Open Graph, JSON-LD) dan `sitemap.xml`/`robots.txt`.
- Isi `SATRIA_WA_ADMIN` dengan nomor WhatsApp admin yang sebenarnya.

## Fitur Anggota & Keuangan

### Halaman website
- **Informasi**: pengumuman dan ruang konsultasi (pesan masuk ke panel admin).
- **Prestasi**: kartu prestasi bisa diberi foto, plus galeri dengan tab **Prestasi** dan **Pelatihan**.
- **Anggota**: login anggota untuk melihat materi, jadwal latihan, dan jadwal pembayaran sesuai cabang.
- Pendaftaran tetap tanpa form pembayaran; pembayaran dilakukan lewat WhatsApp.

### Panel admin
- **Pendaftar**: filter status & status bayar, nominal, total sudah bayar, CSV, dan tombol **Buat Akun Anggota**.
  Saat akun dibuat, username & password ditampilkan sekali — sampaikan ke anggota. Akun otomatis menandai pendaftar sebagai sudah bayar.
- **Akun Anggota**: buat akun manual (nama, kontak, cabang, username, password).
- **Materi Anggota**, **Jadwal Pembayaran**, **Pemasukan**, **Pengeluaran**: CRUD lewat menu masing-masing.
- Materi, jadwal, dan jadwal pembayaran berada **di dalam halaman Anggota** (`#/anggota`) dan hanya tampil setelah login; bukan halaman/card terpisah. **Jadwal tidak ditampilkan di website publik.** Materi dibagi tiga kategori: **Video**, **Dokumen**, **Artikel**.
- Video bisa memakai **file MP4/WebM langsung** (maks 50 MB) atau **link YouTube/Vimeo** (otomatis embed).
- Dokumen PDF/Word diunggah dari panel admin (maks 10 MB); PDF langsung tampil di pembaca bawaan browser.
- Artikel memiliki kolom **Isi Materi** yang bisa dibaca di halaman yang sama.
- Materi bertipe Artikel memiliki kolom **Isi Materi**; anggota membacanya lewat tombol **Baca Materi** di halaman Anggota. Contoh PDF tersedia di `public/materi/panduan-dasar.pdf`.
- **Ringkasan**: kartu statistik belum bayar, sudah bayar, total pendaftar, pemasukan, pengeluaran, dan saldo.

### Endpoint baru
```
POST   /api/konsultasi                 pesan konsultasi (publik)
GET    /api/members                    daftar anggota (admin)
POST   /api/members                    buat anggota (admin)
DELETE /api/members/:id                hapus anggota (admin)
POST   /api/member/login               login anggota
POST   /api/member/logout              logout anggota
GET    /api/member/me                  profil anggota
GET    /api/member/data                materi, jadwal, jadwal bayar
POST   /api/registrations/:id/activate buat akun dari pendaftar
GET    /api/finance                    ringkasan keuangan (admin)
PATCH  /api/member/profile             ubah profil anggota
POST   /api/member/forgot              minta token reset password
POST   /api/member/reset               ganti password dengan token
GET    /api/member-resets              token reset aktif (admin)
POST   /api/analytics                  catat kunjungan/event
GET    /api/analytics                  ringkasan kunjungan (admin)
```
