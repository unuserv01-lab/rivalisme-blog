/* Decap CMS — GitHub OAuth, langkah 2: callback + tukar code jadi token.
 * Vercel serverless function untuk
 * https://rivalisme-blog.vercel.app/api/auth/callback
 * (URL ini yang didaftarkan sebagai "Authorization callback URL" di
 * GitHub OAuth App; GitHub mengarahkan pengguna ke sini setelah setuju.)
 *
 * Cara kerja: periksa state (cookie dari /api/auth), tukar ?code= dengan
 * access_token lewat GitHub (server-side, supaya client_secret aman),
 * lalu kembalikan halaman kecil yang menyerahkan token ke jendela Decap
 * CMS lewat postMessage — hanya ke origin situs ini, dan hanya setelah
 * CMS membalas handshake "authorizing:github". Format pesan persis yang
 * diharapkan Decap CMS (decap-cms-lib-auth):
 *   "authorization:github:success:{\"token\":\"...\",\"provider\":\"github\"}"
 *   "authorization:github:error:{\"message\":\"...\"}"
 *
 * ENV VAR (diisi di Vercel, JANGAN tulis secret di repo):
 *   GITHUB_OAUTH_CLIENT_ID     — Client ID dari GitHub OAuth App
 *   GITHUB_OAUTH_CLIENT_SECRET — Client Secret dari GitHub OAuth App
 */
"use strict";

module.exports = async function handler(req, res) {
  const clientId = process.env.GITHUB_OAUTH_CLIENT_ID;
  const clientSecret = process.env.GITHUB_OAUTH_CLIENT_SECRET;

  let status = "error";
  let content = { message: "missing code" };

  try {
    const host = req.headers.host || "rivalisme-blog.vercel.app";
    const proto = req.headers["x-forwarded-proto"] || "https";
    const url = new URL(req.url || "/", proto + "://" + host);
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    const errParam = url.searchParams.get("error");
    const cookieHeader = req.headers.cookie || "";
    const m = cookieHeader.match(/(?:^|;\s*)oauth_state=([^;]+)/);
    const storedState = m ? decodeURIComponent(m[1]) : "";

    if (!state || !storedState || state !== storedState) {
      content = { message: "state tidak cocok (coba login ulang)" };
    } else if (errParam) {
      content = { message: errParam };
    } else if (!code) {
      content = { message: "missing code" };
    } else if (!clientId || !clientSecret) {
      content = { message: "GITHUB_OAUTH_CLIENT_ID / GITHUB_OAUTH_CLIENT_SECRET belum diisi di Vercel" };
    } else {
      const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          client_id: clientId,
          client_secret: clientSecret,
          code: code,
        }),
      });
      const data = await tokenRes.json().catch(function () { return {}; });
      if (tokenRes.ok && !data.error && typeof data.access_token === "string" && data.access_token) {
        status = "success";
        content = { token: data.access_token, provider: "github" };
      } else {
        content = { message: data.error_description || data.error || ("HTTP " + tokenRes.status) };
      }
    }
  } catch (e) {
    content = { message: String((e && e.message) || e) };
  }

  /* Pesan ke Decap CMS. Jangan kirim token ke origin lain: targetnya
   * window.location.origin (situs ini sendiri), dan hanya setelah CMS
   * membalas handshake "authorizing:github". */
  const message = "authorization:github:" + status + ":" + JSON.stringify(content);
  const safeMessage = JSON.stringify(message).replace(/</g, "\\u003c");
  const html =
    "<!doctype html><html><body><script>\n" +
    "  var allowed = window.location.origin;\n" +
    "  var message = " + safeMessage + ";\n" +
    "  window.addEventListener(\"message\", function (e) {\n" +
    "    if (e.origin !== allowed || e.source !== window.opener) return;\n" +
    "    if (e.data !== \"authorizing:github\") return;\n" +
    "    window.opener.postMessage(message, allowed);\n" +
    "  });\n" +
    "  if (window.opener) window.opener.postMessage(\"authorizing:github\", allowed);\n" +
    "</script></body></html>";

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.statusCode = 200;
  res.end(html);
};
