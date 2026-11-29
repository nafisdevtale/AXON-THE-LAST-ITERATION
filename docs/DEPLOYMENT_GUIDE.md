# Deployment & Rollback Guide — AXON: THE LAST ITERATION

**Release Candidate:** `v1.0.0-rc.1`  
**Hosting Model:** 100% Static Browser Application (zero backend servers, zero databases, zero runtime API keys)

---

## 1. Recommended Static Hosting Provider: Vercel
The repository includes a pre-validated [vercel.json](../vercel.json) configured for zero-config static deployment:
- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Node.js Version:** `22.x`
- **Expected Cost:** `$0 / month` on Vercel Hobby tier (note: static distribution is `47.57 MB` total; 83 voice + 40 music MP3s are streamed on demand, not preloaded in full).

### Configured Caching Policy (`vercel.json`)
| Path Pattern | `Cache-Control` | Rationale |
|---|---|---|
| `/assets/(.*)` | `public, max-age=31536000, immutable` | Content-hashed Vite JS/CSS chunks (`index-*.js`, `vendor-three-*.js`, `vendor-rapier-*.js`). |
| `/audio/(.*)` | `public, max-age=3600, must-revalidate` | Non-hashed runtime MP3s revalidate cleanly so manifest/audio updates stay synchronized. |
| `/index.html` | `public, max-age=0, must-revalidate` | Ensures browsers always pick up fresh hashed asset references immediately after deploy. |

### Configured Security Headers (`vercel.json`)
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `Content-Security-Policy`: Allows `'self'`, `'wasm-unsafe-eval'` (required for Rapier 3D WASM), `'unsafe-inline'` styles, `blob:`/`data:` for CanvasTextures & Web Audio decoding, while blocking external scripts, objects, and clickjacking (`frame-ancestors 'none'`).
- *Note:* Cross-origin isolation (`COOP`/`COEP`) is intentionally omitted because Rapier compat single-threaded WASM does not require `SharedArrayBuffer`.

---

## 2. Portable Hosting Alternatives
Because `vite.config.ts` uses `base: './'`, the `dist/` folder (or extracted `release/axon-the-last-iteration-v1.0.0-rc.1-web.zip`) deploys identically to:
- **Cloudflare Pages:** Build command `npm run build`, output directory `dist`.
- **Netlify:** Build command `npm run build`, publish directory `dist`.
- **GitHub Pages:** Deploy `dist/` to `gh-pages` branch; relative `./` asset URLs automatically resolve under `https://<user>.github.io/AXON-THE-LAST-ITERATION/`.
- **Local HTTP Verification:** Extract the release ZIP and run `npx serve .` or `python3 -m http.server 4173`. **Never open `index.html` over `file://`.**

---

## 3. Authorized Deployment Workflow
1. Complete manual desktop playtesting (`docs/MANUAL_PLAYTEST_GUIDE.md`) and `npm run preview` verification.
2. Obtain explicit creator approval on version (`v1.0.0-rc.1` preview vs. `v1.0.0` public), source license, and public credits.
3. Deploy first to an authorized **Preview Deployment URL** (e.g., Vercel Preview), verify live HTTPS console/network/audio delivery, then promote to Production.

---

## 4. Rollback Strategy (Section 64)
1. **Identify Deployed Release:** Check the Git commit SHA in the Vercel/hosting dashboard and verify `RELEASE_ASSET_MANIFEST.json` / Credits version string (`v1.0.0-rc.1`).
2. **Instant Platform Rollback (Vercel / Cloudflare / Netlify):** Open the project Deployments dashboard, select the last verified green deployment, and click **Promote to Production** / **Rollback** (takes `< 10` seconds without touching other projects).
3. **Rebuild From Known-Good Source Revision:**
   ```bash
   git checkout <known-good-tag-or-sha>
   npm ci
   npm run voice:validate:release
   npm run music:validate:release
   npm run typecheck && npm test && npm run build
   npm run release:validate-dist
   ```
4. **Post-Rollback Verification:** Confirm HTTP `200 OK` on `/index.html`, hashed JS/CSS chunks, and sample `/audio/voice/*.mp3` + `/audio/music/*.mp3`, confirm zero browser console errors, and confirm NK-07 initializes cleanly into Containment Wing NK-07.
