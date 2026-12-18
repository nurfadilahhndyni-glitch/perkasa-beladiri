/* Membuat data/seed.json dari data awal di public/script.js dan public/admin.js */
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");

const scriptSrc = fs.readFileSync(path.join(ROOT, "public", "script.js"), "utf8");
const marker = scriptSrc.indexOf("/* ============================================================\n   RENDER");
if (marker < 0) throw new Error("Marker RENDER tidak ditemukan di script.js");
const dataCode =
  scriptSrc.slice(0, marker) +
  "\n;({ prestasiClub, cabangList, programList, pelatihList, jadwalList, testimoniList, agendaList, faqList })";
const data = vm.runInNewContext(dataCode, {});

const adminSrc = fs.readFileSync(path.join(ROOT, "public", "admin.js"), "utf8");
const match = adminSrc.match(/const PROFIL_DEFAULT = (\{[\s\S]*?\n  \});/);
if (!match) throw new Error("PROFIL_DEFAULT tidak ditemukan di admin.js");
const profil = vm.runInNewContext(`(${match[1]})`, {});

const seed = {
  profil,
  cabang: data.cabangList,
  program: data.programList,
  pelatih: data.pelatihList,
  jadwal: data.jadwalList,
  testimoni: data.testimoniList,
  agenda: data.agendaList,
  faq: data.faqList,
  prestasi: data.prestasiClub,
};

fs.mkdirSync(path.join(ROOT, "data"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "data", "seed.json"), JSON.stringify(seed, null, 2));
console.log(
  "data/seed.json dibuat:",
  Object.entries(seed).map(([k, v]) => `${k}=${Array.isArray(v) ? v.length : "obj"}`).join(", ")
);
