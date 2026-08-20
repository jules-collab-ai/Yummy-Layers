# Yummy Layers — ordering mini-app

A small ordering site for Yummy Layers: customers browse the menu, build an
order, and send it straight to your WhatsApp. A password-protected admin
panel lets you add, edit, and delete products — no code editing required.

## What's in here

```
public/               ← the website (HTML/CSS/JS), this is what gets published
netlify/functions/     ← the backend: login + product storage
netlify.toml           ← tells Netlify how to build/deploy this
package.json           ← the one dependency the functions need (Netlify Blobs)
```

## How the admin panel actually works

Earlier versions of this app checked the password inside the browser, which
means anyone could read the password straight out of the page's code. This
version fixes that:

- The password lives only in an **environment variable** on Netlify's
  servers (`ADMIN_PASSWORD`) — it is never sent to the browser.
- When you type the password, it's checked by a serverless function
  (`netlify/functions/login.js`). If it's correct, the function hands back a
  signed session token (valid for 8 hours).
- Every add/edit/delete request has to include that token. The function
  re-checks the signature on the server before touching the menu — a signed
  token can only be created after a correct password check, using a second
  secret (`ADMIN_TOKEN_SECRET`) that also never leaves the server.
- The product menu itself is stored in **Netlify Blobs**, a small database
  Netlify provides for free — so changes you make in the admin panel are
  saved for good and shown to every visitor.

This is a genuinely secure, standard approach for a small site like this
(password + server-side session token). It's not enterprise-grade (there's
no user accounts, rate-limiting is minimal, tokens aren't revocable before
they expire), but it's a real improvement over a password baked into the
front-end code, and it's appropriate for a small business menu.

## Deploying to Netlify

1. **Unzip this folder** and push it to a GitHub/GitLab/Bitbucket repo (or
   drag-and-drop the whole unzipped folder onto
   [app.netlify.com/drop](https://app.netlify.com/drop) for a quick first
   deploy).
2. In Netlify, create a new site from that repo (or from the drop). Netlify
   will read `netlify.toml` automatically — no build command is needed.
3. Go to **Site configuration → Environment variables** and add:
   - `ADMIN_PASSWORD` — the password you'll type into the admin login box.
   - `ADMIN_TOKEN_SECRET` — any long random string (e.g. run
     `openssl rand -hex 32` on a Mac/Linux terminal, or just mash the
     keyboard for 40+ characters). This is used to sign sessions; it should
     be different from your password and doesn't need to be memorable.
4. Redeploy the site (Netlify → Deploys → Trigger deploy) so the functions
   pick up the new environment variables.
5. Netlify Blobs works automatically for sites deployed on Netlify — no
   extra setup needed.

That's it — your site is live at the `*.netlify.app` URL Netlify gives you
(you can add your own domain later under **Domain management**).

## Changing the admin password later

Go to **Site configuration → Environment variables**, update
`ADMIN_PASSWORD`, and trigger a redeploy. You never need to touch the code.

## Editing the menu

Once deployed, tap **Admin** in the footer of the site, enter the password,
and add/edit/delete products from there. Everything saves automatically.

## Editing branding, colours, or copy

- Colours and fonts: `public/css/styles.css` (CSS variables at the top of
  the file).
- Logo: `public/assets/logo.png` — replace with a new file of the same name
  to swap it.
- WhatsApp/Instagram/TikTok numbers and handles: top of
  `public/js/app.js` (`WHATSAPP_NUMBER`, `IG_HANDLE`, `TT_HANDLE`).
- Hero text, footer text: `public/index.html`.

## Local testing (optional)

If you have Node.js and want to test before deploying:

```
npm install -g netlify-cli
npm install
netlify dev
```

`netlify dev` runs the functions and serves Blobs locally so the whole app
— including the admin panel — works the same way it will in production.
