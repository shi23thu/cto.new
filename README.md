# SteamDT PWA

Minimal, accessible Progressive Web App shell with installability, icons/favicons, basic offline fallback, and deployment docs for Vercel. Use this as a foundation and plug in your SteamDT logic.

## Features

- Installable PWA (manifest + service worker)
- Offline fallback page for navigation requests
- Accessible, semantic HTML with keyboard focus states and a skip link
- ESLint + Prettier with strict defaults
- Zero-build static site that deploys cleanly to Vercel

## Getting started

Prerequisites:
- Node.js 18 or newer

Install dependencies and run locally:

```bash
npm install
npm run dev
# open http://localhost:3000
```

Try the Install button in the header to add the app to your home screen/dock.

## Project structure

- `index.html` – Entry page (links the manifest and registers the service worker).
- `manifest.webmanifest` – Web App Manifest (name, colors, icons, display mode).
- `service-worker.js` – Caches core assets and serves `offline.html` when offline.
- `offline.html` – Minimal offline fallback page.
- `main.js` – Small client script for SW registration and install prompt handling.
- `README.md` – This file.
- `.eslintrc.json`, `.prettierrc.json` – Linting and formatting.

## PWA details

- Manifest already includes name, short_name, theme/background colors, and icons. Replace the placeholder icons with your own for best Lighthouse scores.
- Service worker strategy:
  - Pre-caches shell assets: `/`, `/index.html`, `/manifest.webmanifest`, `/offline.html`.
  - Navigation requests use network-first and fall back to `offline.html` if the request fails.
  - Other requests use cache-first with a network fallback, caching same-origin GET responses.
- iOS notes: Safari uses the standard manifest less consistently. Consider adding Apple touch icons and meta tags (the basic ones are already included in `index.html`).

### Replacing icons/favicons

Update `manifest.webmanifest` with your real icons:

- PNG 192×192 (purpose: any, maskable)
- PNG 512×512 (purpose: any, maskable)

Example manifest icons:

```json
{
  "icons": [
    { "src": "/icons/icon-192x192.png", "sizes": "192x192", "type": "image/png", "purpose": "any maskable" },
    { "src": "/icons/icon-512x512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable" }
  ]
}
```

Then reference a favicon in `index.html`:

```html
<link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32.png" />
```

Create an `icons/` directory at the project root and place your images there.

## SteamDT API integration

This template does not hardwire an API client, but it includes documentation and placeholders so you can wire SteamDT quickly.

1. Obtain a SteamDT API key and keep it private.
2. Use an environment variable called `STEAMDT_API_KEY` in your deployment platform (Vercel instructions below).
3. Prefer calling the SteamDT API from serverless functions to avoid exposing your key in the browser. If you must call from the browser, use an endpoint that you control to proxy and sanitize requests.

### Minimal fetch example (client-side)

```js
async function fetchProfile(steamId) {
  const res = await fetch(`/api/steamdt/profile?steamId=${encodeURIComponent(steamId)}`);
  if (!res.ok) throw new Error('Failed to fetch profile');
  return res.json();
}
```

### Minimal serverless function (Vercel)

Create `api/steamdt/profile.js` at the project root:

```js
export default async function handler(req, res) {
  const { steamId } = req.query;
  const apiKey = process.env.STEAMDT_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'Missing STEAMDT_API_KEY' });
  try {
    const apiRes = await fetch(`https://api.steamdt.example/v1/profile?steamId=${encodeURIComponent(steamId)}`, {
      headers: { Authorization: `Bearer ${apiKey}` }
    });
    const data = await apiRes.json();
    return res.status(apiRes.status).json(data);
  } catch (e) {
    return res.status(502).json({ error: 'Upstream error' });
  }
}
```

This keeps your key server-side and enables client code to call `/api/steamdt/profile` safely.

## Deploying to Vercel

This repo is a static site and deploys out-of-the-box.

1. Push the repository to GitHub/GitLab/Bitbucket.
2. In Vercel, click New Project → Import your repository.
3. Framework Preset: "Other" (or leave auto-detect). Build Command: none. Output Directory: `.`
4. Add Environment Variables (Project → Settings → Environment Variables):
   - `STEAMDT_API_KEY` → your key
5. Deploy.

Notes:
- Service worker and manifest are served at the site root, so installability works by default.
- For serverless API routes, Vercel automatically treats `api/` as Serverless Functions. If you add the example above, no additional config is needed.

## Accessibility

- Semantic landmarks: header (banner), nav (navigation), main (main), footer (contentinfo)
- Visible focus styles and skip link
- Color contrast meets WCAG AA by default
- `aria-live` status region announces online/offline state

Run an audit with Lighthouse (Chrome DevTools → Lighthouse) and follow any recommendations specific to your content.

## Scripts

- `npm run dev` – Serve locally at http://localhost:3000
- `npm run lint` – Lint JavaScript (0 warnings policy)
- `npm run lint:fix` – Auto-fix where possible

## CI and code quality

- ESLint is configured with `eslint:recommended` and Prettier to avoid style conflicts.
- No CI workflow files are included by default to keep the template portable across platforms; add one in your org if needed.

## License

MIT
