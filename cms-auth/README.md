# CMS sign-in helper (Cloudflare Worker)

The content manager at `/admin` saves posts straight to this GitHub repo, so it
needs you to log in with GitHub. GitHub Pages can't run the login step itself,
so this tiny free Cloudflare Worker ([`worker.js`](worker.js)) does it. It
stores nothing; it only passes your login token back to the `/admin` page.

One-time setup, about 15 minutes. Every step works in a phone browser
(Chrome or Safari). Do them in this order.

## 1. Create the Worker (Cloudflare)

1. Go to <https://dash.cloudflare.com/sign-up> and create a free account (or log in).
2. In the menu, open **Compute (Workers)** > **Workers & Pages**, then tap **Create** >
   **Start with Hello World!** (sometimes shown as **Create Worker**).
3. Name it `nusa-cms-auth` and tap **Deploy**.
4. Copy the address it shows, which looks like
   `https://nusa-cms-auth.<your-name>.workers.dev`. You need it in steps 2 and 4.
5. Tap **Edit code**. Delete everything in the editor, then paste the full
   contents of [`worker.js`](https://github.com/Nusasu/Webdesign/blob/main/cms-auth/worker.js).
   Easiest way: open that link and tap the **Copy raw file** button (two
   overlapping squares, top right of the code). Then tap **Deploy**.
   (Before this PR is merged the file is only on the
   [`claude/project-thread-vsudn8` branch](https://github.com/Nusasu/Webdesign/blob/claude/project-thread-vsudn8/cms-auth/worker.js).)

## 2. Create the GitHub login app

1. Go to <https://github.com/settings/applications/new>.
2. Fill in:
   - **Application name:** `Nusa Subur CMS`
   - **Homepage URL:** `https://nusasu.github.io/Webdesign/`
   - **Authorization callback URL:** your Worker address + `/callback`, e.g.
     `https://nusa-cms-auth.<your-name>.workers.dev/callback`
3. Tap **Register application**.
4. Copy the **Client ID**.
5. Tap **Generate a new client secret** and copy it straight away (GitHub shows it only once).
   Don't paste the secret into chat, email or the repo; it only goes into Cloudflare.

## 3. Give the Worker its settings (Cloudflare)

Open your Worker > **Settings** > **Variables and Secrets** > **Add**, and add three:

| Type   | Name                   | Value |
| ------ | ---------------------- | ----- |
| Text   | `GITHUB_CLIENT_ID`     | the Client ID from step 2 |
| Secret | `GITHUB_CLIENT_SECRET` | the client secret from step 2 |
| Text   | `ALLOWED_ORIGINS`      | `https://nusasu.github.io` |

Tap **Deploy** (or **Save and deploy**). Opening your Worker address should now
show "Nusa Subur CMS sign-in helper is running."

If you later move the site to its own domain (e.g. `https://nusa.com.my`), add it to
`ALLOWED_ORIGINS` separated by a comma, and update the Homepage URL in the GitHub app.

## 4. Point the CMS at the Worker

In [`src/admin/config.yml`](../src/admin/config.yml), replace
`https://nusa-cms-auth.YOUR-SUBDOMAIN.workers.dev` with your Worker address
(no `/callback` on the end). You can edit it on GitHub with the pencil icon, or
just send the address to Claude.

## 5. Try it

Open <https://nusasu.github.io/Webdesign/admin/>, tap **Login with GitHub**, approve,
and you'll land on the dashboard. Each time you publish, GitHub rebuilds the site;
changes go live within about two minutes.

## Troubleshooting

- **"Login link expired"**: the login took longer than 10 minutes, or the browser
  blocked cookies for the Worker. Try again in a normal (non-private) tab.
- **"This site is not allowed to sign in here"**: the address shown is missing from
  `ALLOWED_ORIGINS`.
- **GitHub says "redirect_uri is not associated"**: the callback URL in the GitHub
  app doesn't exactly match `<Worker address>/callback`.
- **Popup does nothing on a phone**: allow pop-ups for `nusasu.github.io` in your
  browser settings.

## Deploying from a computer instead (optional)

```bash
cd cms-auth
npx wrangler deploy
npx wrangler secret put GITHUB_CLIENT_ID
npx wrangler secret put GITHUB_CLIENT_SECRET
```
