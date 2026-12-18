/* Konfigurasi PM2 — jalankan: pm2 start ecosystem.config.js --env production */
module.exports = {
  apps: [
    {
      name: "satria-club",
      script: "server.js",
      cwd: __dirname,
      instances: 1,
      exec_mode: "fork",
      watch: false,
      max_memory_restart: "256M",
      env: {
        NODE_ENV: "production",
        PORT: 8080,
        HOST: "0.0.0.0",
        COOKIE_SECURE: "1",
        TRUST_PROXY: "1",
      },
      env_production: {
        NODE_ENV: "production",
        PORT: 8080,
        HOST: "0.0.0.0",
        COOKIE_SECURE: "1",
        TRUST_PROXY: "1",
      },
      error_file: "./logs/error.log",
      out_file: "./logs/out.log",
      log_date_format: "YYYY-MM-DD HH:mm:ss",
    },
  ],
};
