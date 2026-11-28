/* Decap CMS — GitHub OAuth, langkah 1: mulai login.
 * Vercel serverless function untuk https://rivalisme-blog.vercel.app/api/auth
 * (dipanggil Decap CMS saat Tuan klik "Login with GitHub").
 *
 * Cara kerja: buat state acak, simpan di cookie HttpOnly, lalu arahkan
 * browser ke halaman authorize GitHub. GitHub mengembalikan pengguna ke
 * /api/auth/callback (URL callback yang didaftarkan di GitHub OAuth App).
 *
 * ENV VAR (diisi di Vercel, JANGAN tulis secret di repo):
 *   GITHUB_OAUTH_CLIENT_ID     — Client ID dari GitHub OAuth App
 *   GITHUB_OAUTH_CLIENT_SECRET — Client Secret dari GitHub OAuth App
 *   (dipakai di api/auth/callback.js)
 *
 * GitHub OAuth App yang harus dibuat (oleh pemilik akun, lewat browser):
 *   Homepage URL:             https://rivalisme-blog.vercel.app
 *   Authorization callback URL: https://rivalisme-blog.vercel.app/api/auth/callback
 */
"use strict";

const crypto = require("crypto");

const SITE_ORIGIN = "https://rivalisme-blog.vercel.app";
const CALLBACK_URL = SITE_ORIGIN + "/api/auth/callback";

module.exports = async function handler(req, res) {
  const clientId = process.env.GITHUB_OAUTH_CLIENT_ID;
  if (!clientId) {
    res.statusCode = 500;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.end("GITHUB_OAUTH_CLIENT_ID belum diisi di Vercel (Environment Variables).");
    return;
  }

  const state = crypto.randomUUID();
  const authorizeUrl =
    "https://github.com/login/oauth/authorize" +
    "?client_id=" + encodeURIComponent(clientId) +
    "&redirect_uri=" + encodeURIComponent(CALLBACK_URL) +
    "&scope=" + encodeURIComponent("repo,user") +
    "&state=" + encodeURIComponent(state);

  res.setHeader(
    "Set-Cookie",
    "oauth_state=" + state + "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600"
  );
  res.writeHead(302, { Location: authorizeUrl });
  res.end();
};
