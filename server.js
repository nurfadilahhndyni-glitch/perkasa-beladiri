#!/usr/bin/env node
/* ============================================================
   SATRIA MARTIAL ARTS CLUB — Server
   Node.js tanpa dependensi eksternal.
   - Menyajikan file frontend dari folder public/
   - API login (cookie HttpOnly), konten, admin, dan upload gambar
   - Data disimpan di data/db.json, gambar di data/uploads/
   ============================================================ */
"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, "public");
const DATA_DIR = process.env.SATRIA_DATA_DIR ? path.resolve(process.env.SATRIA_DATA_DIR) : path.join(ROOT, "data");
const DB_FILE = path.join(DATA_DIR, "db.json");
const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
const SEED_FILE = path.join(ROOT, "data", "seed.json");
const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.HOST || "127.0.0.1";

const COOKIE_NAME = "satria_session";
const MEMBER_COOKIE = "satria_member";
const SESSION_TTL = 8 * 60 * 60 * 1000;           // 8 jam
const MEMBER_TTL = 24 * 60 * 60 * 1000;           // 24 jam
const MAX_BODY = 6 * 1024 * 1024;                 // 6 MB (JSON)
const MAX_UPLOAD = 3 * 1024 * 1024;               // 3 MB per gambar
const MAX_DOC = 10 * 1024 * 1024;                 // 10 MB per dokumen
const MAX_VIDEO = 50 * 1024 * 1024;               // 50 MB per video
const LOGIN_WINDOW = 15 * 60 * 1000;
const LOGIN_MAX = 10;
const REG_WINDOW = Number(process.env.REG_WINDOW_MS || 10 * 60 * 1000);
const REG_MAX = Number(process.env.REG_MAX || 20);
const TRUST_PROXY = process.env.TRUST_PROXY === "1";   // pakai X-Forwarded-For di balik proxy
const NOTIFY_WEBHOOK = process.env.SATRIA_NOTIFY_WEBHOOK || "";
const WA_ADMIN = process.env.SATRIA_WA_ADMIN || "6281234567890";
const ROLES = ["superadmin", "staff", "pelatih"];

function waLink(phone, text) {
  let digits = String(phone || "").replace(/\D/g, "");
  if (digits.startsWith("0")) digits = "62" + digits.slice(1);
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
function rupiahText(n) {
  return "Rp " + Number(n || 0).toLocaleString("id-ID");
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};
const ALLOWED_EXT = new Set(Object.keys(MIME));

/* ---------------- Database ---------------- */
function readSeed() {
  try {
    return JSON.parse(fs.readFileSync(SEED_FILE, "utf8"));
  } catch (e) {
    console.error("Peringatan: data/seed.json tidak ditemukan/bisa dibaca.");
    return {
      profil: {}, cabang: [], program: [], pelatih: [], jadwal: [], testimoni: [],
      agenda: [], faq: [], prestasi: [], galeri: [], pengumuman: [], konsultasi: [],
      materi: [], jadwalBayar: [], pemasukan: [], pengeluaran: [],
    };
  }
}

function hashPassword(password, salt) {
  return crypto.scryptSync(String(password), salt, 64);
}

function verifyPassword(admin, password) {
  const expected = Buffer.from(admin.hash, "hex");
  const actual = hashPassword(password, admin.salt);
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

function createAdmin(username, password, role) {
  const salt = crypto.randomBytes(16).toString("hex");
  return {
    id: crypto.randomBytes(6).toString("hex"),
    username,
    role: ROLES.includes(role) ? role : "staff",
    salt,
    hash: hashPassword(password, salt).toString("hex"),
    createdAt: new Date().toISOString(),
  };
}

function publicAdmin(admin) {
  return { id: admin.id, username: admin.username, role: admin.role, createdAt: admin.createdAt };
}

function createMember(input) {
  const salt = crypto.randomBytes(16).toString("hex");
  return {
    id: crypto.randomBytes(6).toString("hex"),
    nama: String(input.nama || "").trim().slice(0, 100),
    email: String(input.email || "").trim().toLowerCase().slice(0, 160),
    telepon: String(input.telepon || "").trim().slice(0, 40),
    cabangId: String(input.cabangId || "").trim().slice(0, 80),
    username: String(input.username || "").trim().toLowerCase().slice(0, 60),
    salt,
    hash: hashPassword(input.password, salt).toString("hex"),
    status: "aktif",
    createdAt: new Date().toISOString(),
  };
}

function publicMember(member) {
  return {
    id: member.id, nama: member.nama, email: member.email, telepon: member.telepon,
    cabangId: member.cabangId, username: member.username, status: member.status,
    createdAt: member.createdAt,
  };
}

function migrateDb(database) {
  let changed = false;
  if (!Array.isArray(database.registrations)) {
    database.registrations = [];
    changed = true;
  }
  database.registrations.forEach((r) => {
    if (!r.statusBayar) { r.statusBayar = "belum"; changed = true; }
    if (r.nominal === undefined) {
      const c = (database.content && database.content.cabang || []).find((x) => x.id === r.cabangId);
      const angka = String(c && c.biaya ? c.biaya : "").replace(/[^\d]/g, "");
      r.nominal = Number(angka) || 0;
      changed = true;
    }
    if (r.tanggalBayar === undefined) { r.tanggalBayar = ""; changed = true; }
    if (r.memberId === undefined) { r.memberId = ""; changed = true; }
  });
  if (!Array.isArray(database.admins)) {
    database.admins = [];
    changed = true;
  }
  if (!Array.isArray(database.sessions)) {
    database.sessions = [];
    changed = true;
  }
  if (!Array.isArray(database.members)) {
    database.members = [];
    changed = true;
  }
  if (!Array.isArray(database.memberSessions)) {
    database.memberSessions = [];
    changed = true;
  }
  if (!Array.isArray(database.memberResets)) {
    database.memberResets = [];
    changed = true;
  }
  if (!Array.isArray(database.analytics)) {
    database.analytics = [];
    changed = true;
  }
  const before = database.sessions.length + database.memberSessions.length + database.memberResets.length;
  database.sessions = database.sessions.filter((s) => s && s.tokenHash && s.expires > Date.now());
  database.memberSessions = database.memberSessions.filter((s) => s && s.tokenHash && s.expires > Date.now());
  database.memberResets = database.memberResets.filter((s) => s && s.tokenHash && s.expires > Date.now());
  if (before !== database.sessions.length + database.memberSessions.length + database.memberResets.length) changed = true;
  database.admins.forEach((admin, index) => {
    if (!admin.id) {
      admin.id = crypto.randomBytes(6).toString("hex");
      changed = true;
    }
    if (!admin.role) {
      admin.role = index === 0 ? "superadmin" : "staff";
      changed = true;
    }
    if (admin.role === "editor") {
      admin.role = "staff";
      changed = true;
    }
  });
  if (database.admins.length && !database.admins.some((a) => a.role === "superadmin")) {
    database.admins[0].role = "superadmin";
    changed = true;
  }
  return changed;
}

function writeDb() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_FILE);
}

function initDb() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (fs.existsSync(DB_FILE)) {
    return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
  }
  if (process.env.NODE_ENV === "production" && !process.env.SATRIA_ADMIN_PASS) {
    throw new Error("NODE_ENV=production: wajib menetapkan SATRIA_ADMIN_PASS sebelum pertama kali dijalankan.");
  }
  const username = process.env.SATRIA_ADMIN_USER || "superadmin";
  const password = process.env.SATRIA_ADMIN_PASS || crypto.randomBytes(9).toString("base64url");
  const fresh = {
    version: 2,
    admins: [createAdmin(username, password, "superadmin")],
    sessions: [],
    members: [],
    memberSessions: [],
    memberResets: [],
    analytics: [],
    content: readSeed(),
  };
  fs.writeFileSync(DB_FILE, JSON.stringify(fresh, null, 2));
  console.log("");
  console.log("==========================================");
  console.log(" AKUN ADMIN DIBUAT (simpan baik-baik)");
  console.log(` Username : ${username}`);
  console.log(` Password : ${password}`);
  console.log(" Ganti lewat menu Akun Admin setelah login.");
  console.log("==========================================");
  console.log("");
  return fresh;
}

const db = initDb();
if (migrateDb(db)) writeDb();

function tokenHash(token) {
  return crypto.createHash("sha256").update(String(token)).digest("hex");
}

/* ---------------- Helper HTTP ---------------- */
function securityHeaders() {
  return {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "Content-Security-Policy":
      "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
      "font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; " +
      "frame-src 'self' https://www.youtube.com https://player.vimeo.com; " +
      "media-src 'self' blob:; base-uri 'none'; " +
      "form-action 'self'; frame-ancestors 'none'",
  };
}

function sendJson(res, status, payload, extra = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    ...securityHeaders(),
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Content-Length": Buffer.byteLength(body),
    ...extra,
  });
  res.end(body);
}

function readJson(req) {
  return new Promise((resolve) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY) {
        req.destroy();
        resolve(undefined);
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"));
      } catch (e) {
        resolve(undefined);
      }
    });
    req.on("error", () => resolve(undefined));
  });
}

function getToken(req, name = COOKIE_NAME) {
  const header = req.headers.cookie || "";
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx < 0) continue;
    if (part.slice(0, idx).trim() === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return null;
}

function getAuth(req) {
  const token = getToken(req);
  if (!token) return null;
  const hash = tokenHash(token);
  const session = db.sessions.find((s) => s.tokenHash === hash);
  if (!session) return null;
  if (session.expires < Date.now()) {
    db.sessions = db.sessions.filter((s) => s !== session);
    writeDb();
    return null;
  }
  const admin = db.admins.find((a) => a.id === session.adminId);
  if (!admin) {
    db.sessions = db.sessions.filter((s) => s !== session);
    writeDb();
    return null;
  }
  return { token, admin };
}

function requireAuth(req, res) {
  const auth = getAuth(req);
  if (!auth) {
    sendJson(res, 401, { error: "Silakan login terlebih dahulu." });
    return null;
  }
  return auth;
}

function getMemberAuth(req) {
  const header = req.headers.cookie || "";
  let token = null;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx < 0) continue;
    if (part.slice(0, idx).trim() === MEMBER_COOKIE) {
      token = decodeURIComponent(part.slice(idx + 1).trim());
      break;
    }
  }
  if (!token) return null;
  const hash = tokenHash(token);
  const session = db.memberSessions.find((s) => s.tokenHash === hash);
  if (!session) return null;
  if (session.expires < Date.now()) {
    db.memberSessions = db.memberSessions.filter((s) => s !== session);
    writeDb();
    return null;
  }
  const member = db.members.find((m) => m.id === session.memberId);
  if (!member) {
    db.memberSessions = db.memberSessions.filter((s) => s !== session);
    writeDb();
    return null;
  }
  return { token, member };
}

function requireMember(req, res) {
  const auth = getMemberAuth(req);
  if (!auth) sendJson(res, 401, { error: "Silakan login sebagai anggota." });
  return auth;
}

function requireSuperadmin(req, res) {
  const auth = requireAuth(req, res);
  if (!auth) return null;
  if (auth.admin.role !== "superadmin") {
    sendJson(res, 403, { error: "Fitur ini hanya untuk superadmin." });
    return null;
  }
  return auth;
}

function requireRole(req, res, roles) {
  const auth = requireAuth(req, res);
  if (!auth) return null;
  if (!roles.includes(auth.admin.role)) {
    sendJson(res, 403, { error: "Kamu tidak punya akses untuk fitur ini." });
    return null;
  }
  return auth;
}

function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    return new URL(origin).host === req.headers.host;
  } catch (e) {
    return false;
  }
}

/* ---------------- Rate limit login ---------------- */
const loginAttempts = new Map();
function clientIp(req) {
  if (TRUST_PROXY) {
    const forwarded = req.headers["x-forwarded-for"];
    if (forwarded) return String(forwarded).split(",")[0].trim();
  }
  return (req.socket && req.socket.remoteAddress) || "unknown";
}
function isLoginBlocked(ip) {
  const a = loginAttempts.get(ip);
  if (!a) return false;
  if (Date.now() > a.reset) {
    loginAttempts.delete(ip);
    return false;
  }
  return a.count >= LOGIN_MAX;
}
function recordLoginFail(ip) {
  const a = loginAttempts.get(ip) || { count: 0, reset: Date.now() + LOGIN_WINDOW };
  a.count += 1;
  loginAttempts.set(ip, a);
}

/* ---------------- Validasi konten ---------------- */
const CONTENT_ARRAYS = [
  "cabang", "program", "pelatih", "jadwal", "testimoni", "agenda", "faq",
  "prestasi", "galeri", "pengumuman", "konsultasi", "materi", "jadwalBayar",
  "pemasukan", "pengeluaran",
];
const PRIVATE_CONTENT_KEYS = ["konsultasi", "materi", "jadwalBayar", "pemasukan", "pengeluaran"];

function normalizeContent(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const out = { profil: input.profil && typeof input.profil === "object" && !Array.isArray(input.profil) ? input.profil : {} };
  for (const key of CONTENT_ARRAYS) {
    out[key] = Array.isArray(input[key]) ? input[key] : [];
  }
  if (JSON.stringify(out).length > MAX_BODY) return null;
  return out;
}

/* ---------------- Pendaftaran ---------------- */
const REG_STATUSES = ["baru", "diproses", "selesai"];
const REG_PAY_STATUSES = ["belum", "sudah"];
const regAttempts = new Map();

function nominalCabang(cabangId) {
  const c = (db.content.cabang || []).find((x) => x.id === cabangId);
  const angka = String(c && c.biaya ? c.biaya : "").replace(/[^\d]/g, "");
  return Number(angka) || 0;
}
const konsultasiAttempts = new Map();

function normalizeRegistration(input) {
  if (!input || typeof input !== "object") return null;
  if (String(input.website || "").trim()) return null; // honeypot anti-spam
  const text = (v, max) => String(v == null ? "" : v).trim().slice(0, max);
  const nama = text(input.nama, 120);
  const email = text(input.email, 160);
  const telepon = text(input.telepon, 40);
  const usia = Number(input.usia);
  const cabangId = text(input.cabangId, 80);
  const lokasi = text(input.lokasi, 200);
  if (!nama || !telepon || !cabangId || !lokasi) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  if (!Number.isFinite(usia) || usia < 4 || usia > 100) return null;
  return {
    nama,
    email,
    telepon,
    usia,
    cabangId,
    cabangNama: text(input.cabangNama, 120),
    program: text(input.program, 80),
    lokasi,
    catatan: text(input.catatan, 1000),
  };
}

/* ---------------- API ---------------- */
async function handleApi(req, res, url) {
  const route = `${req.method} ${url.pathname}`;

  if (route === "GET /api/health") {
    return sendJson(res, 200, { ok: true });
  }

  if (route === "GET /api/content") {
    const out = { ...db.content };
    if (!getAuth(req)) PRIVATE_CONTENT_KEYS.forEach((key) => { delete out[key]; });
    return sendJson(res, 200, out);
  }

  if (route === "POST /api/login") {
    if (!sameOrigin(req)) return sendJson(res, 403, { error: "Origin tidak diizinkan." });
    const ip = clientIp(req);
    if (isLoginBlocked(ip)) {
      return sendJson(res, 429, { error: "Terlalu banyak percobaan. Coba lagi beberapa menit lagi." });
    }
    const body = await readJson(req);
    if (!body) return sendJson(res, 400, { error: "Data tidak valid." });
    const admin = db.admins.find((a) => a.username === String(body.username || "").trim());
    if (!admin || !verifyPassword(admin, String(body.password || ""))) {
      recordLoginFail(ip);
      return sendJson(res, 401, { error: "Username atau password salah." });
    }
    loginAttempts.delete(ip);
    const token = crypto.randomBytes(32).toString("hex");
    db.sessions.push({ tokenHash: tokenHash(token), adminId: admin.id, expires: Date.now() + SESSION_TTL });
    writeDb();
    const secure = process.env.COOKIE_SECURE === "1" ? "; Secure" : "";
    res.setHeader(
      "Set-Cookie",
      `${COOKIE_NAME}=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${SESSION_TTL / 1000}${secure}`
    );
    return sendJson(res, 200, { username: admin.username, role: admin.role, id: admin.id });
  }

  if (route === "POST /api/logout") {
    const token = getToken(req);
    if (token) {
      const hash = tokenHash(token);
      db.sessions = db.sessions.filter((s) => s.tokenHash !== hash);
      writeDb();
    }
    res.setHeader("Set-Cookie", `${COOKIE_NAME}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0`);
    return sendJson(res, 200, { ok: true });
  }

  if (route === "GET /api/me") {
    const auth = requireAuth(req, res);
    if (!auth) return;
    return sendJson(res, 200, { id: auth.admin.id, username: auth.admin.username, role: auth.admin.role });
  }

  /* ---------- Akun anggota ---------- */
  if (route === "GET /api/members") {
    const auth = requireRole(req, res, ["superadmin", "staff"]);
    if (!auth) return;
    return sendJson(res, 200, db.members.map(publicMember));
  }

  if (route === "POST /api/members") {
    if (!sameOrigin(req)) return sendJson(res, 403, { error: "Origin tidak diizinkan." });
    const auth = requireRole(req, res, ["superadmin", "staff"]);
    if (!auth) return;
    const body = await readJson(req);
    if (!body) return sendJson(res, 400, { error: "Data tidak valid." });
    const username = String(body.username || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (!username || password.length < 8) {
      return sendJson(res, 400, { error: "Username wajib diisi dan password minimal 8 karakter." });
    }
    if (db.members.some((m) => m.username === username)) {
      return sendJson(res, 400, { error: "Username sudah dipakai." });
    }
    const member = createMember({ ...body, username, password });
    if (!member.nama || !member.cabangId) {
      return sendJson(res, 400, { error: "Nama dan cabang wajib diisi." });
    }
    db.members.unshift(member);
    writeDb();
    return sendJson(res, 201, publicMember(member));
  }

  const memberMatch = url.pathname.match(/^\/api\/members\/([a-f0-9]{12})$/);
  if (memberMatch && req.method === "DELETE") {
    if (!sameOrigin(req)) return sendJson(res, 403, { error: "Origin tidak diizinkan." });
    const auth = requireRole(req, res, ["superadmin", "staff"]);
    if (!auth) return;
    db.members = db.members.filter((m) => m.id !== memberMatch[1]);
    db.memberSessions = db.memberSessions.filter((s) => s.memberId !== memberMatch[1]);
    writeDb();
    return sendJson(res, 200, { ok: true });
  }

  if (route === "POST /api/member/login") {
    if (!sameOrigin(req)) return sendJson(res, 403, { error: "Origin tidak diizinkan." });
    const ip = "member:" + clientIp(req);
    if (isLoginBlocked(ip)) return sendJson(res, 429, { error: "Terlalu banyak percobaan. Coba lagi nanti." });
    const body = await readJson(req);
    if (!body) return sendJson(res, 400, { error: "Data tidak valid." });
    const username = String(body.username || "").trim().toLowerCase();
    const member = db.members.find((m) => m.username === username);
    if (!member || !verifyPassword(member, String(body.password || ""))) {
      recordLoginFail(ip);
      return sendJson(res, 401, { error: "Username atau password salah." });
    }
    loginAttempts.delete(ip);
    const token = crypto.randomBytes(32).toString("hex");
    db.memberSessions.push({ tokenHash: tokenHash(token), memberId: member.id, expires: Date.now() + MEMBER_TTL });
    writeDb();
    const secure = process.env.COOKIE_SECURE === "1" ? "; Secure" : "";
    res.setHeader("Set-Cookie", `${MEMBER_COOKIE}=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${MEMBER_TTL / 1000}${secure}`);
    return sendJson(res, 200, publicMember(member));
  }

  if (route === "POST /api/member/logout") {
    const token = getToken(req, MEMBER_COOKIE);
    if (token) {
      const hash = tokenHash(token);
      db.memberSessions = db.memberSessions.filter((s) => s.tokenHash !== hash);
      writeDb();
    }
    res.setHeader("Set-Cookie", `${MEMBER_COOKIE}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0`);
    return sendJson(res, 200, { ok: true });
  }

  if (route === "GET /api/member/me") {
    const auth = requireMember(req, res);
    if (!auth) return;
    return sendJson(res, 200, publicMember(auth.member));
  }

  if (route === "GET /api/member/data") {
    const auth = requireMember(req, res);
    if (!auth) return;
    const cabang = (db.content.cabang || []).find((c) => c.id === auth.member.cabangId);
    const namaCabang = cabang ? cabang.nama : "";
    const cocok = (value) => !value || value === "Semua" || value === namaCabang;
    return sendJson(res, 200, {
      profil: db.content.profil || {},
      materi: (db.content.materi || []).filter((m) => cocok(m.cabang)),
      jadwal: (db.content.jadwal || []).filter((j) => j.cabangId === auth.member.cabangId),
      jadwalBayar: (db.content.jadwalBayar || []).filter((j) => cocok(j.cabang)),
    });
  }

  if (route === "PATCH /api/member/profile") {
    if (!sameOrigin(req)) return sendJson(res, 403, { error: "Origin tidak diizinkan." });
    const auth = requireMember(req, res);
    if (!auth) return;
    const body = await readJson(req);
    if (!body) return sendJson(res, 400, { error: "Data tidak valid." });
    const clean = (v, max) => String(v == null ? "" : v).trim().slice(0, max);
    const nama = clean(body.nama, 100), email = clean(body.email, 160), telepon = clean(body.telepon, 40);
    if (!nama) return sendJson(res, 400, { error: "Nama wajib diisi." });
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return sendJson(res, 400, { error: "Email tidak valid." });
    Object.assign(auth.member, { nama, email, telepon });
    writeDb();
    return sendJson(res, 200, publicMember(auth.member));
  }

  if (route === "POST /api/member/forgot") {
    if (!sameOrigin(req)) return sendJson(res, 403, { error: "Origin tidak diizinkan." });
    const body = await readJson(req);
    if (!body) return sendJson(res, 400, { error: "Data tidak valid." });
    const identity = String(body.username || "").trim().toLowerCase();
    const member = db.members.find((m) =>
      m.username === identity || String(m.email || "").toLowerCase() === identity || m.telepon === identity);
    if (!member) return sendJson(res, 404, { error: "Akun tidak ditemukan." });
    const token = crypto.randomBytes(5).toString("hex");
    db.memberResets = db.memberResets.filter((r) => r.memberId !== member.id);
    db.memberResets.push({ token, tokenHash: tokenHash(token), memberId: member.id, expires: Date.now() + 30 * 60 * 1000 });
    writeDb();
    return sendJson(res, 200, {
      ok: true,
      token: process.env.NODE_ENV === "production" ? undefined : token,
      whatsappUrl: waLink(WA_ADMIN, `Permintaan reset password anggota ${member.username}. Token: ${token}`),
      pesan: "Token reset berlaku 30 menit. Hubungi pengelola jika tidak langsung tampil.",
    });
  }

  if (route === "POST /api/member/reset") {
    if (!sameOrigin(req)) return sendJson(res, 403, { error: "Origin tidak diizinkan." });
    const body = await readJson(req);
    if (!body) return sendJson(res, 400, { error: "Data tidak valid." });
    const token = String(body.token || "").trim();
    const password = String(body.password || "");
    if (!token || password.length < 8) return sendJson(res, 400, { error: "Token tidak valid atau password minimal 8 karakter." });
    const reset = db.memberResets.find((r) => r.tokenHash === tokenHash(token) && r.expires > Date.now());
    if (!reset) return sendJson(res, 400, { error: "Token tidak valid atau sudah kedaluwarsa." });
    const member = db.members.find((m) => m.id === reset.memberId);
    if (!member) return sendJson(res, 404, { error: "Anggota tidak ditemukan." });
    member.salt = crypto.randomBytes(16).toString("hex");
    member.hash = hashPassword(password, member.salt).toString("hex");
    db.memberResets = db.memberResets.filter((r) => r !== reset);
    db.memberSessions = db.memberSessions.filter((s) => s.memberId !== member.id);
    writeDb();
    return sendJson(res, 200, { ok: true });
  }

  if (route === "GET /api/member-resets") {
    const auth = requireRole(req, res, ["superadmin", "staff"]);
    if (!auth) return;
    return sendJson(res, 200, db.memberResets.map((r) => ({
      token: r.token,
      username: (db.members.find((m) => m.id === r.memberId) || {}).username || "",
      expires: new Date(r.expires).toISOString(),
    })));
  }

  if (route === "PUT /api/content") {
    if (!sameOrigin(req)) return sendJson(res, 403, { error: "Origin tidak diizinkan." });
    const auth = requireRole(req, res, ["superadmin", "pelatih"]);
    if (!auth) return;
    const body = await readJson(req);
    const content = normalizeContent(body);
    if (!content) return sendJson(res, 400, { error: "Konten tidak valid atau terlalu besar." });
    if (auth.admin.role === "pelatih") {
      const changed = Object.keys(content).filter(
        (key) => JSON.stringify(content[key] ?? null) !== JSON.stringify(db.content[key] ?? null)
      );
      if (changed.some((key) => key !== "jadwal")) {
        return sendJson(res, 403, { error: "Pelatih hanya bisa mengubah jadwal latihan." });
      }
    }
    db.content = content;
    writeDb();
    return sendJson(res, 200, { ok: true });
  }

  if (route === "POST /api/content/reset") {
    if (!sameOrigin(req)) return sendJson(res, 403, { error: "Origin tidak diizinkan." });
    const auth = requireSuperadmin(req, res);
    if (!auth) return;
    db.content = readSeed();
    writeDb();
    return sendJson(res, 200, { ok: true });
  }

  /* ---------- Pendaftaran anggota ---------- */
  if (route === "POST /api/registrations") {
    if (!sameOrigin(req)) return sendJson(res, 403, { error: "Origin tidak diizinkan." });
    const ip = clientIp(req);
    const attempt = regAttempts.get(ip);
    if (attempt && Date.now() < attempt.reset && attempt.count >= REG_MAX) {
      return sendJson(res, 429, { error: "Terlalu banyak pendaftaran. Coba lagi nanti." });
    }
    const body = await readJson(req);
    const reg = normalizeRegistration(body);
    if (!reg) return sendJson(res, 400, { error: "Data pendaftaran tidak lengkap atau tidak valid." });
    const entry = {
      id: crypto.randomBytes(8).toString("hex"),
      ...reg,
      status: "baru",
      statusBayar: "belum",
      nominal: nominalCabang(reg.cabangId),
      tanggalBayar: "",
      memberId: "",
      catatanAdmin: "",
      createdAt: new Date().toISOString(),
    };
    db.registrations.unshift(entry);
    writeDb();
    const current = regAttempts.get(ip) || { count: 0, reset: Date.now() + REG_WINDOW };
    current.count += 1;
    regAttempts.set(ip, current);

    if (NOTIFY_WEBHOOK) {
      try {
        Promise.resolve(
          fetch(NOTIFY_WEBHOOK, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              type: "pendaftaran_baru",
              id: entry.id,
              nama: entry.nama,
              telepon: entry.telepon,
              email: entry.email,
              cabang: entry.cabangNama,
              lokasi: entry.lokasi,
              waktu: entry.createdAt,
            }),
          })
        ).catch((err) => console.error("Webhook notifikasi gagal:", err.message));
      } catch (err) {
        console.error("Webhook notifikasi gagal:", err.message);
      }
    }

    return sendJson(res, 201, {
      ok: true,
      id: entry.id,
      whatsappUrl: waLink(WA_ADMIN, `Pendaftar baru PERKASA: ${entry.nama} — ${entry.cabangNama} (${entry.lokasi}). Nominal: ${rupiahText(entry.nominal)}.`),
    });
  }

  /* ---------- Ruang konsultasi (publik) ---------- */
  if (route === "POST /api/konsultasi") {
    if (!sameOrigin(req)) return sendJson(res, 403, { error: "Origin tidak diizinkan." });
    const ip = clientIp(req);
    const attempt = konsultasiAttempts.get(ip);
    if (attempt && Date.now() < attempt.reset && attempt.count >= 5) {
      return sendJson(res, 429, { error: "Terlalu banyak pesan. Coba lagi nanti." });
    }
    const body = await readJson(req);
    if (!body) return sendJson(res, 400, { error: "Data tidak valid." });
    if (String(body.website || "").trim()) return sendJson(res, 201, { ok: true, id: "spam" });
    const text = (v, max) => String(v == null ? "" : v).trim().slice(0, max);
    const nama = text(body.nama, 100), kontak = text(body.kontak, 80), pesan = text(body.pesan, 1000);
    if (!nama || !kontak || !pesan) return sendJson(res, 400, { error: "Nama, kontak, dan pesan wajib diisi." });
    const entry = {
      id: crypto.randomBytes(6).toString("hex"),
      nama, kontak, pesan, status: "baru",
      createdAt: new Date().toISOString(),
    };
    if (!Array.isArray(db.content.konsultasi)) db.content.konsultasi = [];
    db.content.konsultasi.unshift(entry);
    writeDb();
    const current = konsultasiAttempts.get(ip) || { count: 0, reset: Date.now() + 10 * 60 * 1000 };
    current.count += 1;
    konsultasiAttempts.set(ip, current);
    return sendJson(res, 201, { ok: true, id: entry.id });
  }

  if (route === "GET /api/registrations") {
    const auth = requireRole(req, res, ["superadmin", "staff"]);
    if (!auth) return;
    return sendJson(res, 200, db.registrations);
  }

  const regMatch = url.pathname.match(/^\/api\/registrations\/([a-f0-9]{16})$/);
  if (regMatch && (req.method === "PATCH" || req.method === "DELETE")) {
    if (!sameOrigin(req)) return sendJson(res, 403, { error: "Origin tidak diizinkan." });
    const auth = requireRole(req, res, ["superadmin", "staff"]);
    if (!auth) return;
    const reg = db.registrations.find((r) => r.id === regMatch[1]);
    if (!reg) return sendJson(res, 404, { error: "Pendaftar tidak ditemukan." });
    if (req.method === "DELETE") {
      db.registrations = db.registrations.filter((r) => r.id !== reg.id);
      writeDb();
      return sendJson(res, 200, { ok: true });
    }
    const body = await readJson(req);
    if (!body) return sendJson(res, 400, { error: "Data tidak valid." });
    if (body.status !== undefined) {
      if (!REG_STATUSES.includes(body.status)) return sendJson(res, 400, { error: "Status tidak valid." });
      reg.status = body.status;
    }
    if (body.catatanAdmin !== undefined) reg.catatanAdmin = String(body.catatanAdmin).slice(0, 1000);
    if (body.statusBayar !== undefined) {
      if (!REG_PAY_STATUSES.includes(body.statusBayar)) return sendJson(res, 400, { error: "Status bayar tidak valid." });
      reg.statusBayar = body.statusBayar;
      if (body.statusBayar === "sudah" && !reg.tanggalBayar) reg.tanggalBayar = new Date().toISOString().slice(0, 10);
      if (body.statusBayar === "belum") reg.tanggalBayar = "";
    }
    if (body.nominal !== undefined) {
      const n = Number(body.nominal);
      if (!Number.isFinite(n) || n < 0) return sendJson(res, 400, { error: "Nominal tidak valid." });
      reg.nominal = n;
    }
    if (body.tanggalBayar !== undefined) reg.tanggalBayar = String(body.tanggalBayar).slice(0, 40);
    writeDb();
    const wa = reg.statusBayar === "sudah"
      ? waLink(reg.telepon, `Pembayaran PERKASA dikonfirmasi.\nNama: ${reg.nama}\nCabang: ${reg.cabangNama || reg.cabangId}\nNominal: ${rupiahText(reg.nominal)}\nTerima kasih.`)
      : null;
    return sendJson(res, 200, { ...reg, whatsappUrl: wa });
  }

  const activateMatch = url.pathname.match(/^\/api\/registrations\/([a-f0-9]{16})\/activate$/);
  if (activateMatch && req.method === "POST") {
    if (!sameOrigin(req)) return sendJson(res, 403, { error: "Origin tidak diizinkan." });
    const auth = requireRole(req, res, ["superadmin", "staff"]);
    if (!auth) return;
    const reg = db.registrations.find((r) => r.id === activateMatch[1]);
    if (!reg) return sendJson(res, 404, { error: "Pendaftar tidak ditemukan." });
    if (reg.memberId && db.members.some((m) => m.id === reg.memberId)) {
      const existing = db.members.find((m) => m.id === reg.memberId);
      return sendJson(res, 200, { username: existing.username, password: "(sudah dibuat)", member: publicMember(existing) });
    }
    const username = (reg.email || "").split("@")[0].toLowerCase().replace(/[^a-z0-9._-]/g, "") || "anggota" + reg.id.slice(0, 6);
    let unique = username, n = 2;
    while (db.members.some((m) => m.username === unique)) unique = `${username}${n++}`;
    const password = crypto.randomBytes(6).toString("base64url");
    const member = createMember({
      nama: reg.nama, email: reg.email, telepon: reg.telepon,
      cabangId: reg.cabangId, username: unique, password,
    });
    db.members.unshift(member);
    reg.memberId = member.id;
    reg.statusBayar = "sudah";
    if (!reg.tanggalBayar) reg.tanggalBayar = new Date().toISOString().slice(0, 10);
    reg.status = "selesai";
    writeDb();
    return sendJson(res, 201, {
      username: unique,
      password,
      member: publicMember(member),
      whatsappUrl: waLink(member.telepon, `Akun anggota PERKASA sudah dibuat.\nUsername: ${unique}\nPassword: ${password}\nCabang: ${reg.cabangNama || reg.cabangId}\nSilakan login di halaman Anggota.`),
    });
  }

  if (route === "GET /api/finance") {
    const auth = requireRole(req, res, ["superadmin", "staff"]);
    if (!auth) return;
    const regs = db.registrations || [];
    const pemasukan = db.content.pemasukan || [];
    const pengeluaran = db.content.pengeluaran || [];
    const totalPemasukan = pemasukan.reduce((n, x) => n + (Number(x.jumlah) || 0), 0);
    const totalPengeluaran = pengeluaran.reduce((n, x) => n + (Number(x.jumlah) || 0), 0);
    return sendJson(res, 200, {
      pendaftar: regs.length,
      sudahBayar: regs.filter((r) => r.statusBayar === "sudah").length,
      belumBayar: regs.filter((r) => r.statusBayar !== "sudah").length,
      totalPendaftar: regs.reduce((n, r) => n + (Number(r.nominal) || 0), 0),
      totalPemasukan,
      totalPengeluaran,
      saldo: totalPemasukan - totalPengeluaran,
      anggota: db.members.length,
    });
  }

  if (route === "POST /api/analytics") {
    if (!sameOrigin(req)) return sendJson(res, 403, { error: "Origin tidak diizinkan." });
    const ip = clientIp(req);
    const key = "analytics:" + ip;
    const a = regAttempts.get(key);
    if (a && Date.now() < a.reset && a.count >= 100) return sendJson(res, 200, { ok: true });
    const body = await readJson(req);
    if (!body || String(body.website || "").trim()) return sendJson(res, 200, { ok: true });
    db.analytics.push({
      event: String(body.event || "pageview").slice(0, 40),
      path: String(body.path || "").slice(0, 120),
      waktu: new Date().toISOString(),
    });
    if (db.analytics.length > 5000) db.analytics = db.analytics.slice(-5000);
    writeDb();
    const current = regAttempts.get(key) || { count: 0, reset: Date.now() + REG_WINDOW };
    current.count += 1;
    regAttempts.set(key, current);
    return sendJson(res, 200, { ok: true });
  }

  if (route === "GET /api/analytics") {
    const auth = requireRole(req, res, ["superadmin", "staff"]);
    if (!auth) return;
    const rows = db.analytics || [];
    return sendJson(res, 200, {
      total: rows.length,
      pageview: rows.filter((r) => r.event === "pageview").length,
      pendaftaran: rows.filter((r) => r.event === "pendaftaran").length,
      konsultasi: rows.filter((r) => r.event === "konsultasi").length,
    });
  }

  if (route === "POST /api/account") {
    if (!sameOrigin(req)) return sendJson(res, 403, { error: "Origin tidak diizinkan." });
    const auth = requireAuth(req, res);
    if (!auth) return;
    const body = await readJson(req);
    if (!body) return sendJson(res, 400, { error: "Data tidak valid." });
    const admin = auth.admin;
    if (!verifyPassword(admin, String(body.currentPassword || ""))) {
      return sendJson(res, 401, { error: "Password saat ini salah." });
    }
    const username = String(body.username || "").trim();
    if (username.length < 3) return sendJson(res, 400, { error: "Username minimal 3 karakter." });
    if (db.admins.some((a) => a.id !== admin.id && a.username === username)) {
      return sendJson(res, 409, { error: "Username sudah dipakai." });
    }
    if (body.password) {
      const password = String(body.password);
      if (password.length < 8) return sendJson(res, 400, { error: "Password baru minimal 8 karakter." });
      admin.salt = crypto.randomBytes(16).toString("hex");
      admin.hash = hashPassword(password, admin.salt).toString("hex");
    }
    admin.username = username;
    writeDb();
    return sendJson(res, 200, { ok: true, id: admin.id, username, role: admin.role });
  }

  /* ---------- Kelola admin (superadmin) ---------- */
  if (route === "GET /api/admins") {
    const auth = requireSuperadmin(req, res);
    if (!auth) return;
    return sendJson(res, 200, db.admins.map(publicAdmin));
  }

  if (route === "POST /api/admins") {
    if (!sameOrigin(req)) return sendJson(res, 403, { error: "Origin tidak diizinkan." });
    const auth = requireSuperadmin(req, res);
    if (!auth) return;
    const body = await readJson(req);
    if (!body) return sendJson(res, 400, { error: "Data tidak valid." });
    const username = String(body.username || "").trim();
    const password = String(body.password || "");
    const role = ROLES.includes(body.role) ? body.role : "staff";
    if (username.length < 3) return sendJson(res, 400, { error: "Username minimal 3 karakter." });
    if (db.admins.some((a) => a.username === username)) {
      return sendJson(res, 409, { error: "Username sudah dipakai." });
    }
    if (password.length < 8) return sendJson(res, 400, { error: "Password minimal 8 karakter." });
    const admin = createAdmin(username, password, role);
    db.admins.push(admin);
    writeDb();
    return sendJson(res, 201, publicAdmin(admin));
  }

  const adminMatch = url.pathname.match(/^\/api\/admins\/([a-f0-9]+)$/);
  if (adminMatch) {
    const id = adminMatch[1];
    if (req.method !== "PUT" && req.method !== "DELETE") {
      return sendJson(res, 405, { error: "Metode tidak diizinkan." });
    }
    if (!sameOrigin(req)) return sendJson(res, 403, { error: "Origin tidak diizinkan." });
    const auth = requireSuperadmin(req, res);
    if (!auth) return;
    const target = db.admins.find((a) => a.id === id);
    if (!target) return sendJson(res, 404, { error: "Admin tidak ditemukan." });
    const superadminCount = db.admins.filter((a) => a.role === "superadmin").length;

    if (req.method === "DELETE") {
      if (target.id === auth.admin.id) return sendJson(res, 400, { error: "Tidak bisa menghapus akun sendiri." });
      if (target.role === "superadmin" && superadminCount <= 1) {
        return sendJson(res, 400, { error: "Harus ada minimal satu superadmin." });
      }
      db.admins = db.admins.filter((a) => a.id !== id);
      db.sessions = db.sessions.filter((s) => s.adminId !== id);
      writeDb();
      return sendJson(res, 200, { ok: true });
    }

    const body = await readJson(req);
    if (!body) return sendJson(res, 400, { error: "Data tidak valid." });
    const username = String(body.username || "").trim();
    const role = ROLES.includes(body.role) ? body.role : target.role;
    if (username.length < 3) return sendJson(res, 400, { error: "Username minimal 3 karakter." });
    if (db.admins.some((a) => a.id !== id && a.username === username)) {
      return sendJson(res, 409, { error: "Username sudah dipakai." });
    }
    if (target.role === "superadmin" && role !== "superadmin" && superadminCount <= 1) {
      return sendJson(res, 400, { error: "Harus ada minimal satu superadmin." });
    }
    if (body.password) {
      const password = String(body.password);
      if (password.length < 8) return sendJson(res, 400, { error: "Password minimal 8 karakter." });
      target.salt = crypto.randomBytes(16).toString("hex");
      target.hash = hashPassword(password, target.salt).toString("hex");
    }
    target.username = username;
    target.role = role;
    writeDb();
    return sendJson(res, 200, publicAdmin(target));
  }

  /* ---------- Upload gambar ---------- */
  if (route === "POST /api/uploads") {
    if (!sameOrigin(req)) return sendJson(res, 403, { error: "Origin tidak diizinkan." });
    const auth = requireRole(req, res, ["superadmin"]);
    if (!auth) return;
    const body = await readJson(req);
    if (!body) return sendJson(res, 400, { error: "Data tidak valid." });
    const extMap = {
      "image/png": ".png", "image/jpeg": ".jpg", "image/webp": ".webp", "image/gif": ".gif",
      "video/mp4": ".mp4", "video/webm": ".webm",
      "application/pdf": ".pdf", "application/msword": ".doc",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
    };
    const ext = extMap[String(body.mime || "")];
    if (!ext) return sendJson(res, 400, { error: "Format tidak didukung. Gunakan gambar, video MP4/WebM, atau dokumen PDF/DOC/DOCX." });
    const isDoc = [".pdf", ".doc", ".docx"].includes(ext);
    const isVideo = [".mp4", ".webm"].includes(ext);
    const limit = isVideo ? MAX_VIDEO : isDoc ? MAX_DOC : MAX_UPLOAD;
    let buf;
    try {
      buf = Buffer.from(String(body.data || ""), "base64");
    } catch (e) {
      return sendJson(res, 400, { error: "Data file tidak valid." });
    }
    if (!buf.length) return sendJson(res, 400, { error: "Data file kosong." });
    if (buf.length > limit) {
      return sendJson(res, 413, { error: isVideo ? "Ukuran video maksimal 50 MB." : isDoc ? "Ukuran dokumen maksimal 10 MB." : "Ukuran gambar maksimal 3 MB." });
    }
    const valid =
      (ext === ".png" && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) ||
      (ext === ".jpg" && buf[0] === 0xff && buf[1] === 0xd8) ||
      (ext === ".webp" && buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP") ||
      (ext === ".gif" && buf.subarray(0, 3).toString() === "GIF") ||
      (ext === ".mp4" && buf.subarray(4, 8).toString() === "ftyp") ||
      (ext === ".webm" && buf.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]))) ||
      (ext === ".pdf" && buf.subarray(0, 5).toString() === "%PDF-") ||
      (ext === ".doc" && buf.subarray(0, 8).equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]))) ||
      (ext === ".docx" && buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 0x03 && buf[3] === 0x04);
    if (!valid) return sendJson(res, 400, { error: "Isi file tidak valid." });
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    const name = `${crypto.randomBytes(8).toString("hex")}${ext}`;
    fs.writeFileSync(path.join(UPLOAD_DIR, name), buf);
    return sendJson(res, 201, { url: `/uploads/${name}` });
  }

  return sendJson(res, 404, { error: "Endpoint tidak ditemukan." });
}

/* ---------------- File statis ---------------- */
function serveStatic(req, res, url) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    return sendJson(res, 405, { error: "Metode tidak diizinkan." });
  }
  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch (e) {
    return sendJson(res, 400, { error: "URL tidak valid." });
  }
  if (pathname === "/") pathname = "/index.html";
  const filePath = path.resolve(PUBLIC_DIR, "." + pathname);
  if (filePath !== PUBLIC_DIR && !filePath.startsWith(PUBLIC_DIR + path.sep)) {
    return sendJson(res, 403, { error: "Forbidden" });
  }
  const ext = path.extname(filePath).toLowerCase();
  function send404Page() {
    try {
      const html = fs.readFileSync(path.join(PUBLIC_DIR, "404.html"));
      res.writeHead(404, { ...securityHeaders(), "Content-Type": "text/html; charset=utf-8", "Content-Length": html.length });
      return res.end(html);
    } catch (_) {
      return sendJson(res, 404, { error: "Tidak ditemukan" });
    }
  }
  if (!ALLOWED_EXT.has(ext)) return send404Page();

  fs.readFile(filePath, (err, data) => {
    if (err) return send404Page();
    res.writeHead(200, {
      ...securityHeaders(),
      "Content-Type": MIME[ext] || "application/octet-stream",
      "Cache-Control": "no-cache",
      "Content-Length": data.length,
    });
    res.end(req.method === "HEAD" ? undefined : data);
  });
}

function serveUpload(req, res, url) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    return sendJson(res, 405, { error: "Metode tidak diizinkan." });
  }
  const name = path.basename(decodeURIComponent(url.pathname));
  if (!/^[a-f0-9]{16}\.(png|jpg|webp|gif|mp4|webm|pdf|doc|docx)$/.test(name)) {
    return sendJson(res, 404, { error: "Tidak ditemukan" });
  }
  const filePath = path.join(UPLOAD_DIR, name);
  fs.readFile(filePath, (err, data) => {
    if (err) return sendJson(res, 404, { error: "Tidak ditemukan" });
    res.writeHead(200, {
      ...securityHeaders(),
      "Content-Type": MIME[path.extname(name).toLowerCase()],
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Length": data.length,
    });
    res.end(req.method === "HEAD" ? undefined : data);
  });
}

/* ---------------- Server ---------------- */
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
    if (url.pathname.startsWith("/api/")) return await handleApi(req, res, url);
    if (url.pathname.startsWith("/uploads/")) return serveUpload(req, res, url);
    if (url.pathname === "/sitemap.xml" || url.pathname === "/robots.txt") {
      try {
        const host = String(req.headers.host || "localhost");
        const file = path.join(PUBLIC_DIR, url.pathname.slice(1));
        const text = fs.readFileSync(file, "utf8").replace(/https:\/\/perkasaclub\.id/g, `https://${host}`);
        res.writeHead(200, { ...securityHeaders(), "Content-Type": url.pathname.endsWith(".xml") ? "application/xml; charset=utf-8" : "text/plain; charset=utf-8", "Content-Length": Buffer.byteLength(text) });
        return res.end(text);
      } catch (_) { /* lanjut ke static */ }
    }
    return serveStatic(req, res, url);
  } catch (err) {
    console.error("Kesalahan server:", err);
    if (!res.headersSent) sendJson(res, 500, { error: "Terjadi kesalahan server." });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`SATRIA berjalan di http://${HOST === "0.0.0.0" ? "localhost" : HOST}:${PORT}`);
  console.log(`Data: ${DB_FILE}`);
});

setInterval(() => {
  const before = db.sessions.length + db.memberSessions.length + db.memberResets.length;
  db.sessions = db.sessions.filter((s) => s.expires > Date.now());
  db.memberSessions = db.memberSessions.filter((s) => s.expires > Date.now());
  db.memberResets = db.memberResets.filter((s) => s.expires > Date.now());
  if (before !== db.sessions.length + db.memberSessions.length + db.memberResets.length) writeDb();
}, 10 * 60 * 1000).unref();

process.on("SIGINT", () => { console.log("\nServer dihentikan."); process.exit(0); });
process.on("SIGTERM", () => { console.log("\nServer dihentikan."); process.exit(0); });
