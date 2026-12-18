/* Uji API server: jalankan dengan `node tools/api-test.js` */
"use strict";

const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const assert = require("assert");

const ROOT = path.join(__dirname, "..");
const PORT = 8099;
const BASE = `http://127.0.0.1:${PORT}`;
const DATA_DIR = path.join(ROOT, ".test-data");
const ADMIN = { username: "testadmin", password: "testpassword123" };

function clean() {
  fs.rmSync(DATA_DIR, { recursive: true, force: true });
}

async function waitReady(timeout = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try {
      const res = await fetch(`${BASE}/api/health`);
      if (res.ok) return;
    } catch (e) {
      /* server belum siap */
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error("Server tidak siap");
}

let passed = 0;
let failed = 0;
async function test(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log(`PASS ${name}`);
  } catch (err) {
    failed += 1;
    console.log(`FAIL ${name} -> ${err.message}`);
  }
}

(async () => {
  clean();
  const child = spawn(process.execPath, [path.join(ROOT, "server.js")], {
    env: {
      ...process.env,
      PORT: String(PORT),
      HOST: "127.0.0.1",
      SATRIA_DATA_DIR: DATA_DIR,
      SATRIA_ADMIN_USER: ADMIN.username,
      SATRIA_ADMIN_PASS: ADMIN.password,
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  child.stdout.on("data", () => {});
  child.stderr.on("data", () => {});

  try {
    await waitReady();
    let cookie = "";

    await test("GET /api/content publik", async () => {
      const res = await fetch(`${BASE}/api/content`);
      assert.equal(res.status, 200);
      const data = await res.json();
      assert.ok(Array.isArray(data.cabang) && data.cabang.length > 0);
      assert.ok(data.profil && data.profil.brandName);
    });

    await test("login salah ditolak", async () => {
      const res = await fetch(`${BASE}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: ADMIN.username, password: "salah" }),
      });
      assert.equal(res.status, 401);
    });

    await test("login benar mengembalikan cookie", async () => {
      const res = await fetch(`${BASE}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(ADMIN),
      });
      assert.equal(res.status, 200);
      const setCookie = res.headers.get("set-cookie");
      assert.ok(setCookie && setCookie.includes("satria_session="));
      cookie = setCookie.split(";")[0];
    });

    await test("GET /api/me dengan sesi", async () => {
      const res = await fetch(`${BASE}/api/me`, { headers: { cookie } });
      assert.equal(res.status, 200);
      assert.equal((await res.json()).username, ADMIN.username);
    });

    await test("PUT /api/content tanpa login ditolak", async () => {
      const res = await fetch(`${BASE}/api/content`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profil: {}, cabang: [] }),
      });
      assert.equal(res.status, 401);
    });

    await test("PUT /api/content dengan login tersimpan", async () => {
      const content = { profil: { brandName: "SATRIA UJI" }, cabang: [{ id: "uji", nama: "Cabang Uji", lokasi: [] }] };
      const res = await fetch(`${BASE}/api/content`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", cookie },
        body: JSON.stringify(content),
      });
      assert.equal(res.status, 200);
      const pub = await (await fetch(`${BASE}/api/content`)).json();
      assert.equal(pub.profil.brandName, "SATRIA UJI");
      assert.equal(pub.cabang[0].nama, "Cabang Uji");
    });

    await test("ganti akun: password lama salah ditolak", async () => {
      const res = await fetch(`${BASE}/api/account`, {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie },
        body: JSON.stringify({ username: "admin2", currentPassword: "salah", password: "passwordbaru123" }),
      });
      assert.equal(res.status, 401);
    });

    await test("ganti akun berhasil", async () => {
      const res = await fetch(`${BASE}/api/account`, {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie },
        body: JSON.stringify({ username: "admin2", currentPassword: ADMIN.password, password: "passwordbaru123" }),
      });
      assert.equal(res.status, 200);
    });

    await test("password lama tidak bisa login lagi", async () => {
      const res = await fetch(`${BASE}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(ADMIN),
      });
      assert.equal(res.status, 401);
    });

    await test("password baru bisa login", async () => {
      const res = await fetch(`${BASE}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: "admin2", password: "passwordbaru123" }),
      });
      assert.equal(res.status, 200);
    });

    await test("daftar admin (superadmin)", async () => {
      const res = await fetch(`${BASE}/api/admins`, { headers: { cookie } });
      assert.equal(res.status, 200);
      const list = await res.json();
      assert.equal(list.length, 1);
      assert.equal(list[0].role, "superadmin");
      assert.equal(list[0].hash, undefined);
    });

    await test("upload gambar dan sajikan", async () => {
      const png = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
      const res = await fetch(`${BASE}/api/uploads`, {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie },
        body: JSON.stringify({ mime: "image/png", data: png }),
      });
      assert.equal(res.status, 201);
      const { url } = await res.json();
      const img = await fetch(BASE + url);
      assert.equal(img.status, 200);
      assert.equal(img.headers.get("content-type"), "image/png");
    });

    await test("upload menolak file bukan gambar", async () => {
      const res = await fetch(`${BASE}/api/uploads`, {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie },
        body: JSON.stringify({ mime: "image/png", data: Buffer.from("bukan gambar").toString("base64") }),
      });
      assert.equal(res.status, 400);
    });

    let registrationId = "";

    await test("pendaftaran publik tersimpan", async () => {
      const res = await fetch(`${BASE}/api/registrations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nama: "Pendaftar Uji", email: "uji@example.com", telepon: "08123456789", usia: 20, cabangId: "taekwondo", cabangNama: "Taekwondo", lokasi: "TK Pusat Kebayoran" }),
      });
      assert.equal(res.status, 201);
      registrationId = (await res.json()).id;
    });

    await test("pendaftaran tidak valid ditolak", async () => {
      const res = await fetch(`${BASE}/api/registrations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nama: "X", email: "bukan-email", telepon: "", usia: 3 }),
      });
      assert.equal(res.status, 400);
    });

    await test("daftar pendaftar butuh login", async () => {
      const res = await fetch(`${BASE}/api/registrations`);
      assert.equal(res.status, 401);
    });

    await test("admin melihat pendaftar", async () => {
      const res = await fetch(`${BASE}/api/registrations`, { headers: { cookie } });
      assert.equal(res.status, 200);
      const list = await res.json();
      assert.equal(list.length, 1);
      assert.equal(list[0].nama, "Pendaftar Uji");
      assert.equal(list[0].status, "baru");
    });

    await test("admin mengubah status pendaftar", async () => {
      const res = await fetch(`${BASE}/api/registrations/${registrationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", cookie },
        body: JSON.stringify({ status: "selesai", catatanAdmin: "Sudah dihubungi" }),
      });
      assert.equal(res.status, 200);
      const data = await res.json();
      assert.equal(data.status, "selesai");
      assert.equal(data.catatanAdmin, "Sudah dihubungi");
    });

    await test("admin menghapus pendaftar", async () => {
      const res = await fetch(`${BASE}/api/registrations/${registrationId}`, { method: "DELETE", headers: { cookie } });
      assert.equal(res.status, 200);
      const list = await (await fetch(`${BASE}/api/registrations`, { headers: { cookie } })).json();
      assert.equal(list.length, 0);
    });

    let staffId = "";
    let staffCookie = "";
    let pelatihId = "";
    let pelatihCookie = "";

    await test("superadmin membuat staff pendaftaran", async () => {
      const res = await fetch(`${BASE}/api/admins`, {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie },
        body: JSON.stringify({ username: "staff1", password: "staffpass123", role: "staff" }),
      });
      assert.equal(res.status, 201);
      staffId = (await res.json()).id;
      const login = await fetch(`${BASE}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: "staff1", password: "staffpass123" }),
      });
      assert.equal(login.status, 200);
      staffCookie = login.headers.get("set-cookie").split(";")[0];
    });

    await test("staff boleh akses pendaftar, tidak boleh konten/admin", async () => {
      const list = await fetch(`${BASE}/api/registrations`, { headers: { cookie: staffCookie } });
      assert.equal(list.status, 200);
      const edit = await fetch(`${BASE}/api/content`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", cookie: staffCookie },
        body: JSON.stringify({ profil: {}, cabang: [] }),
      });
      assert.equal(edit.status, 403);
      const admins = await fetch(`${BASE}/api/admins`, { headers: { cookie: staffCookie } });
      assert.equal(admins.status, 403);
    });

    await test("superadmin membuat pelatih", async () => {
      const res = await fetch(`${BASE}/api/admins`, {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie },
        body: JSON.stringify({ username: "pelatih1", password: "pelatihpass123", role: "pelatih" }),
      });
      assert.equal(res.status, 201);
      pelatihId = (await res.json()).id;
      const login = await fetch(`${BASE}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: "pelatih1", password: "pelatihpass123" }),
      });
      assert.equal(login.status, 200);
      pelatihCookie = login.headers.get("set-cookie").split(";")[0];
    });

    await test("pelatih boleh ubah jadwal saja", async () => {
      const content = await (await fetch(`${BASE}/api/content`)).json();
      const jadwal = [...content.jadwal, { hari: "Minggu", jam: "10.00", cabangId: (content.cabang[0] || {}).id || "uji", lokasi: "Lokasi Uji", level: "Pemula", pelatih: "Pelatih 1" }];
      const ok = await fetch(`${BASE}/api/content`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", cookie: pelatihCookie },
        body: JSON.stringify({ ...content, jadwal }),
      });
      assert.equal(ok.status, 200);

      const denied = await fetch(`${BASE}/api/content`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", cookie: pelatihCookie },
        body: JSON.stringify({ ...content, profil: { brandName: "Diubah Pelatih" } }),
      });
      assert.equal(denied.status, 403);

      const regs = await fetch(`${BASE}/api/registrations`, { headers: { cookie: pelatihCookie } });
      assert.equal(regs.status, 403);
    });

    await test("superadmin terakhir tidak bisa diturunkan", async () => {
      const me = await (await fetch(`${BASE}/api/me`, { headers: { cookie } })).json();
      const res = await fetch(`${BASE}/api/admins/${me.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", cookie },
        body: JSON.stringify({ username: me.username, role: "staff" }),
      });
      assert.equal(res.status, 400);
    });

    await test("superadmin menghapus staff & pelatih", async () => {
      const staff = await fetch(`${BASE}/api/admins/${staffId}`, { method: "DELETE", headers: { cookie } });
      assert.equal(staff.status, 200);
      const pelatih = await fetch(`${BASE}/api/admins/${pelatihId}`, { method: "DELETE", headers: { cookie } });
      assert.equal(pelatih.status, 200);
    });

    await test("reset konten ke seed", async () => {
      const res = await fetch(`${BASE}/api/content/reset`, { method: "POST", headers: { cookie } });
      assert.equal(res.status, 200);
      const pub = await (await fetch(`${BASE}/api/content`)).json();
      assert.ok(pub.cabang.length > 1);
      assert.notEqual(pub.profil.brandName, "SATRIA UJI");
    });

    await test("file statis frontend disajikan", async () => {
      const res = await fetch(`${BASE}/`);
      assert.equal(res.status, 200);
      assert.ok((await res.text()).includes("PERKASA"));
    });

    await test("path traversal ditolak", async () => {
      const res = await fetch(`${BASE}/..%2fserver.js`);
      assert.ok([403, 404].includes(res.status));
    });

    await test("file rahasia data tidak disajikan", async () => {
      const res = await fetch(`${BASE}/../data/db.json`);
      assert.ok([403, 404].includes(res.status));
    });

    await test("logout menghapus sesi", async () => {
      const res = await fetch(`${BASE}/api/logout`, { method: "POST", headers: { cookie } });
      assert.equal(res.status, 200);
      const me = await fetch(`${BASE}/api/me`, { headers: { cookie } });
      assert.equal(me.status, 401);
    });
  } finally {
    child.kill();
    await new Promise((resolve) => setTimeout(resolve, 500));
    clean();
  }

  console.log(`\n${passed} lolos, ${failed} gagal`);
  process.exit(failed ? 1 : 0);
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
