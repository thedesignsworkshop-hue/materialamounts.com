# Material Amounts — materialamounts.com

Free home materials calculators for US and UK users: deck stain, wallpaper, paver, paint and concrete. Static site, no server, no database, no WordPress, no paid services. Cost: $0 to run (domain cost only, bought by the owner).

## Stack

- **Astro 5**, static output (`output: 'static'`, build to `dist/`)
- **Plain CSS**, mobile-first, no framework, no heavy plugins
- **Vanilla JavaScript** calculators — calculations run in the browser
- **Sveltia CMS** at `/admin` (Decap successor), Git-based, config in `public/admin/config.yml`
- **Cloudflare Pages** (free tier) for hosting, **GitHub** for source code
- **Auth:** GitHub backend via a Cloudflare Worker OAuth proxy in `auth-worker/` (sveltia-cms-auth / decap-proxy pattern). No secrets in this repo.

## Calculators

| Calculator | URL | Formula (shown on page) |
|---|---|---|
| Deck stain | `/calculators/deck-stain/` | Area = deck + railings (2.5 sq ft/ft) + steps (4 sq ft/step); gallons = area / coverage x coats x 1.10 waste. Smooth 300, rough 200 sq ft/gal. |
| Wallpaper | `/calculators/wallpaper/` | Strip method. Strip = height + repeat + 4 in trim. Strips/roll = floor(roll / strip). Rolls = ceil(strips needed / strips per roll), 10% spare. US 20.5 in x 33 ft, EU 53 cm x 10.05 m. |
| Paver | `/calculators/paver/` | Pavers = area / paver area x (1 + waste 5/10%). Base 4-6 in gravel, 1 in bedding sand, ~100 lb/cu ft. Polymeric sand 1 x 50 lb bag / ~80 sq ft. |
| Paint | `/calculators/paint/` | Gallons = area / 350 sq ft/gal x coats x 1.10 waste. |
| Concrete | `/calculators/concrete/` | Cu ft = L x W x depth/12. Cu yd = cu ft / 27. 60 lb bag = 0.45 cu ft, 80 lb bag = 0.6 cu ft. |

All calculators have a US imperial / UK metric toggle. Coverage rates are standard label ranges, shown on each page. Check the product label before buying.

## Local development

```bash
cd site
npm install
npm run dev     # http://localhost:4321
npm run build   # output in dist/
npm run preview # preview the built site
```

## Deploy — GitHub + Cloudflare Pages (owner's accounts only)

1. **GitHub (owner):** create a new public or private repo, e.g. `materialamounts.com`, in YOUR GitHub account. Push this code to it. Do not use anyone else's account.
2. **Cloudflare Pages (owner):** in YOUR Cloudflare account, Pages > Create application > Connect to Git > select the repo.
   - Framework preset: Astro
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Root directory: `site` (if the repo root is this `site/` folder, leave root blank; if the repo contains the whole goal folder, set root to `site`)
   - Deploy. You get a `*.pages.dev` URL.
3. **Domain (owner):** buy `materialamounts.com` yourself (registrar of your choice, Cloudflare Registrar recommended, $11.17/yr). In Cloudflare Pages > Custom domains > Set up a custom domain > enter `materialamounts.com` and `www.materialamounts.com`. Cloudflare adds the DNS records for you. No DNS changes by hand are needed if the domain is on Cloudflare nameservers.
4. **Search Console / Analytics:** after the domain is live, add the site in Google Search Console (your Google account) and verify via DNS or HTML file. Add your GA4 Measurement ID in the CMS (Site settings) or in `src/data/site.json` (`ga4Id`). Leave it blank until then.
5. **AdSense:** do NOT apply until the site has real content and some traffic. When you apply, add your client ID in Site settings (`adsenseClient`) and paste ad code in the CMS Ads collection. No AdSense approval is guaranteed. `public/ads.txt` is a placeholder — add your real publisher line only after approval.

## CMS — /admin

Open `https://materialamounts.com/admin`. Sveltia CMS loads from the pinned CDN in `public/admin/index.html` (sveltia-cms@0.66.1).

### Auth setup (do this before first CMS login)

1. **GitHub OAuth App (owner's GitHub):** Settings > Developer settings > OAuth Apps > New OAuth App.
   - Homepage URL: `https://materialamounts.com`
   - Authorization callback URL: `https://YOUR-WORKER-URL/callback`
   - Note the Client ID and Client Secret. Never share them in chat, never commit them.
2. **Cloudflare Worker (owner's Cloudflare):** from `auth-worker/`:
   ```bash
   npx wrangler login
   wrangler secret put GITHUB_CLIENT_ID
   wrangler secret put GITHUB_CLIENT_SECRET
   wrangler deploy
   ```
   See `auth-worker/README.md`. The Worker URL is shown after deploy.
3. **Config:** in `public/admin/config.yml`, replace `__WORKER_URL__` with your Worker URL, and `thedesignsworkshop-hue/materialamounts.com` with your real repo. Commit and redeploy.
4. Log in at `/admin` with your GitHub account. Sveltia commits changes to the repo as `[cms]` commits, and Cloudflare Pages rebuilds automatically.

**Single-author fallback:** if you do not want OAuth yet, run `npm run dev` locally and use Sveltia's local backend (`local_backend: true` in config.yml) to edit content on your own machine, then push with git. Never commit a personal access token.

### What you can edit in /admin (no code needed)

- **Blog posts** — create, edit, publish, delete. Stored in `src/content/blog/*.md`.
- **Pages** — in `src/content/pages/*.md` (managed in CMS; link them from nav in Site settings if you publish one).
- **Calculators** — titles, SEO titles/descriptions, coverage defaults, waste %, roll sizes.
- **Site settings** — site name, tagline, nav, footer, logo text, GA4 ID, AdSense client ID.
- **Ads** — AdSense code snippets per placement, on/off switch. Ads are OFF by default.
- **Affiliate links** — retailer, label, URL, calculator. Empty at launch.
- **Media** — uploads go to `public/uploads`, shown as `/uploads/...`.

### How to add a new calculator

1. Copy an existing page in `src/pages/calculators/`, e.g. `paint.astro`, to a new file.
2. Add its settings to `src/data/calculators.json` and to the CMS Calculators collection in `public/admin/config.yml`.
3. Add a card on the home page and `/calculators/`, and a link in the blog if relevant.
4. Add its formula to `src/lib/calculators.mjs` and a test case in `TESTING.md`.
5. `npm run build` to check it, then commit.

### How to add a blog post or an ad

- **Post:** in /admin, Blog posts > New, fill title, description, date, tags, body in Markdown, Save, then Publish (editorial workflow). Or add a `.md` file in `src/content/blog/`.
- **Ad:** in /admin, Site settings > Ads, paste the AdSense code for a placement and set Ads enabled to true. Ads are placeholders only until AdSense approves the site.

## SEO readiness

- SEO title, meta description, canonical and Open Graph on every page (editable in CMS / data files).
- XML sitemap via `@astrojs/sitemap` (`/sitemap-index.xml`), `robots.txt`, favicon.
- JSON-LD FAQPage on deck stain / wallpaper / paver, HowTo on deck stain.
- Semantic headings, one H1 per page, fast static HTML, inlined CSS, no JavaScript framework on the page.
- Contact form is a placeholder with no backend (see `src/pages/contact.astro`). Free options: Formspree, or a Cloudflare Worker. Connect one before publishing the form as live.

## Costs

$0 for hosting (Cloudflare Pages free), $0 for CMS, $0 for code. Only cost is the domain, bought by the owner (about $11.17/yr at Cloudflare Registrar, price at time of writing, check at checkout).

## Files

- `astro.config.mjs`, `package.json` — Astro 5, sitemap
- `src/pages/` — home, calculators, blog, about, contact, privacy, affiliate disclosure, 404
- `src/content/blog/` — 3 launch posts
- `src/data/` — `site.json`, `calculators.json`, `ads.json`, `affiliates.json` (all CMS-editable)
- `src/lib/calculators.mjs` — shared calculator logic, used for testing
- `public/admin/` — Sveltia CMS
- `auth-worker/` — Cloudflare Worker OAuth proxy (template, no secrets)
- `TESTING.md` — calculator test results
- `DEPLOY-CHECKLIST.md` — what the owner must provide
