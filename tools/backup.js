/* Backup data website: db.json, seed.json, dan folder uploads */
"use strict";
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const DATA_DIR = process.env.SATRIA_DATA_DIR ? path.resolve(process.env.SATRIA_DATA_DIR) : path.join(ROOT, "data");
const BACKUP_DIR = process.env.SATRIA_BACKUP_DIR ? path.resolve(process.env.SATRIA_BACKUP_DIR) : path.join(ROOT, "backups");
const KEEP = Number(process.env.BACKUP_KEEP || 14);

const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const target = path.join(BACKUP_DIR, "backup-" + stamp);
fs.mkdirSync(target, { recursive: true });

for (const name of ["db.json", "seed.json"]) {
  const src = path.join(DATA_DIR, name);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(target, name));
}
const uploads = path.join(DATA_DIR, "uploads");
if (fs.existsSync(uploads)) fs.cpSync(uploads, path.join(target, "uploads"), { recursive: true });

const all = fs.readdirSync(BACKUP_DIR).filter((d) => d.startsWith("backup-")).sort();
for (const old of all.slice(0, Math.max(0, all.length - KEEP))) {
  fs.rmSync(path.join(BACKUP_DIR, old), { recursive: true, force: true });
}

console.log("Backup selesai:", target);
