# Testing — Material Amounts

## Mobile-first redesign (9 Dec 2026, local only — NOT pushed or deployed)
- Mobile audit (dist HTML + CSS, no headless browser available in this session): tap targets below 44px — category pills ~36px, presets ~34px, Copy/Reset `.btn.small` ~36px, US/UK toggle ~40px, segmented-control spans ~37px; range sliders used the native ~16px thumb (hard to grab); the US/UK toggle was `inline-flex` with no wrap, ~314px wide against 320px of content at 360px viewport (near-overflow); search bar button crowded the input at 360px; category pills wrapped into 3 rows; tables in blog/content cards had no horizontal-scroll containment; hero stats were a wrapping flex row.
- Fixes in `src/styles/global.css` (design system unchanged, forest green + amber, no new fonts/images/scripts): all interactive controls now min-height 44px (buttons 48px); US/UK toggle is full-width flex with `flex:1` buttons, smaller font at ≤400px; range sliders have a 28px custom thumb and 8px track with a 32px touch height; search bar wraps at ≤520px with the button full-width below the input; hero CTAs stack full-width at ≤640px and hero stats become a 2-column grid; category pills become a single horizontally scrollable row (no page overflow, scrollbar hidden, snap) at ≤760px; tables scroll inside their card; `.wrap` padding 16px at ≤640px; `overflow-x:clip` on html/body as a safety net; page-head icon shrinks to 52px on mobile; FAQ summaries and related links get ≥44px tap areas.
- Step-by-step calculator forms (markup only, field IDs/defaults/scripts/formulas untouched): each form now groups fields in `.calc-step` blocks with a numbered heading and a short hint — deck (1 Your deck, 2 Surface & coats), wallpaper (1 Your wall, 2 Your roll), paver (1 Your area, 2 Paver size, 3 Waste & base), paint (1 Your room), concrete (1 Your slab). Results panel unchanged in content; Copy/Reset buttons are now flex:1, min-height 48px on mobile. URLs, SEO meta, JSON-LD, blog content and `/admin/` untouched.
- Verification (Node harness /tmp/mobile-verify.cjs, run against built dist HTML): **523 checks PASS, 0 fail, 18 pages** — 12 calculator formula samples (deck 1.86/0.79 gal, wallpaper 3/3 rolls, paver 126/704, paint 2.51/0.79 gal, concrete 1.23/4.44 cu yd, bags 75/56), page-script defaults + UK toggles in dist (deck 1.86 gal / 7.1 litres, UK→US restores 16 ft exactly; paint 2.51 gal / 9.5 litres; wallpaper 3 rolls; paver 126; concrete 1.23 cu yd), exactly 1 H1 per indexable page, all JSON-LD blocks parse, 0 missing internal links (assets favicon.svg and /_astro/*.css verified on disk), calc-step present on all 5 calculator pages.
- Build: `npm run build` passed, 17 pages in 4.52s, dist 344K (was 340K).
- Not verified: no headless browser in this session, so no real 360/375/768px render, no PageSpeed/Core Web Vitals measurement, and the shared Base script's slider/preset/copy interactions were not re-run in a DOM (page scripts were). Main agent should do a live phone-width (375px) browser check before publishing, plus PageSpeed Insights for LCP/INP/CLS.

## SEO audit + implementation (9 Dec 2026, local only — NOT pushed or deployed)
- Live checks (curl): all 16 indexable URLs return 200 (home, /calculators/ + 5 calculators, /blog/ + 3 posts, /about/, /contact/, /privacy-policy/, /affiliate-disclosure/, robots.txt, sitemap-index.xml, sitemap-0.xml); bad URL returns 404; no-slash calculator URL 307-redirects to trailing-slash URL.
- **Redirects fixed live via Cloudflare API (already live, not part of the code push):** `always_use_https` was OFF — http:// served 200. Turned ON (verified: http:// → 301 https://). Created a zone Redirect Rule "www to apex" (verified: https://www.materialamounts.com/calculators/deck-stain/ → 301 https://materialamounts.com/calculators/deck-stain/, path and query preserved). Canonical on all pages is https://materialamounts.com/ (non-www).
- Sitemap: @astrojs/sitemap generates sitemap-index.xml + sitemap-0.xml with 16 URLs (was 15, + /terms/). Includes home, /calculators/, all 5 calculators, /about/, /contact/, /privacy-policy/, /affiliate-disclosure/, /terms/, /blog/ + 3 posts. Excludes /admin/ (static public file, never in sitemap) and 404. Auto-updates on build when pages are added.
- robots.txt: now `Disallow: /admin/` + `Sitemap: https://materialamounts.com/sitemap-index.xml`. Nothing indexable is blocked.
- On-page: every indexable page has a unique title and meta description (120–160 chars after fixes), exactly one H1, canonical, OG tags. Fixed short descriptions: /contact/ (25→93 chars), /privacy-policy/ (36→142), /affiliate-disclosure/ (42→135), /about/ (85→136); /calculators/ title strengthened (34→82 chars); 404 description lengthened and canonical pointed at home, JSON-LD suppressed on 404.
- Heading hierarchy: added H2 "Browse all calculators" (/calculators/), H2 "Latest guides" (/blog/), H2 sections on /about/, /contact/, /affiliate-disclosure/ so card H3s no longer follow H1 directly.
- Structured data (all validated with Python json.loads; @graph): WebPage on every indexable page; WebSite (+ publisher Organization, name+URL only, no fake address/phone) on homepage; BreadcrumbList on calculators index, all 5 calculators, blog index, all 3 blog posts; FAQPage on all 5 calculators (paint + concrete are new, with matching visible FAQ sections); HowTo on deck stain (unchanged); Article on all 3 blog posts (real pubDate 2026-12-09, author "Material Amounts", no fake data). **SoftwareApplication deliberately NOT added**: the calculators are free web tools, not downloadable software, and adding it with no ratings would be thin markup. No ratings/reviews anywhere.
- Internal linking: homepage now lists all 3 blog posts as cards (was a generic card); deck/wallpaper/paver calculator pages link to their matching blog guide; concrete links to the paver guide + blog index; paint links to blog index (no paint guide exists yet — content opportunity). Blog posts each link to their calculator. Link check over dist: 0 missing internal links.
- Content added: /terms/ page (Terms of Use + Disclaimer, estimates only, no guarantee, no fake business address), footer link added; paint + concrete each gained a visible FAQ section (3 Q&As) and a "How to use the result" section. Formulas, worked examples, existing FAQs and JSON-LD content untouched.
- Performance: dist 340K total, 17 pages; largest HTML file 24K; no external fonts, no images, no external scripts on public pages (only Sveltia CDN on /admin/); inline vanilla JS only. Core Web Vitals targets are plausible (static HTML, no render-blocking third-party JS) but LCP/INP/CLS can only be measured in a real browser / PageSpeed, not verified here.
- GA4: set later by the main agent — Measurement ID G-FRFZ52HEHF, verified live (see MEMORY.md, 9 Dec 2026 03:47 PKT). The "blank" note above is superseded.
- Admin untouched in function: /admin/index.html still @sveltia/cms@5.6.7, config.yml base_url still the auth Worker URL, noindex meta intact.
- Calculator re-tests (src/lib/calculators.mjs, documented samples): all 10 samples PASS — deck 1.86 / 0.79 gal, wallpaper 3 / 3 rolls, paver 126 / 704, paint 2.51 / 0.79 gal, concrete 1.23 / 4.44 cu yd, bags 75/56 and 267/200.
- Build: `npm run build` passed, 17 pages in 2.91s.
- Remaining, needs the user (not doable locally): Google Search Console Domain Property verification (DNS TXT record — needs the user in GSC + Cloudflare DNS), sitemap submission, URL inspection / indexing requests, GA4 Measurement ID, Bing Webmaster Tools. No indexing claim can be made until GSC shows it.

## UI/UX redesign (9 Dec 2026, local only — NOT pushed or deployed)
- Full premium redesign, plain CSS + vanilla JS, no new dependencies. Files changed:
  `src/styles/global.css` (new design system), `src/layouts/Base.astro` (header/footer, shared UI script: search, sliders, presets, copy, reset),
  `src/components/CalcIcon.astro` (new, inline SVG icons), `src/pages/index.astro` (hero, search, category pills, cards),
  `src/pages/calculators/index.astro` (search, pills, icon cards), all 5 calculator pages (new layout, sliders, presets, copy/reset, dark results panel, shopping list, related calculators).
- Formulas, field IDs, defaults, SEO titles/descriptions, headings, URLs, blog content and JSON-LD are unchanged. `calculators.mjs` untouched.
- `public/admin/` untouched (index.html still @sveltia/cms@5.6.7, config.yml base_url still the auth Worker URL).
- Build: `npm run build` passed, 16 pages, dist 304K.
- Formula tests (src/lib/calculators.mjs, documented samples): all 24 checks PASS — deck 1.86 / 0.79 gal, wallpaper 3 / 3 rolls, paver 126 / 704, paint 2.51 / 0.79 gal, concrete 1.23 / 4.44 cu yd, 75/56 and 267/200 bags.
- Page-script tests (Node DOM-stub harness, /tmp/test-pages.cjs, run against built dist HTML): ALL PASS — defaults, UK toggles (deck 7.1 litres, paint 9.5 litres), sliders, presets, reset, copy handler, homepage search (paint → 1 card) and category filter (indoor → 2 cards).
- Link check: 399 internal links in dist, none missing. All pages have title + meta description (admin has none, by design, noindex). No emoji, no old sveltia-cms@0.66.1 anywhere. Breakpoints 900/760/640px + prefers-reduced-motion.
- Known behaviour kept from the original code: US/UK toggles on wallpaper/paver/paint/concrete reset values to fixed defaults; deck toggle converts values, so repeated toggles accumulate small rounding (e.g. 16 ft → 4.88 m → 16.01 ft). Slider max extends if a typed value exceeds it.
- Not tested in a live browser (subagent has no browser task); main agent should do a visual check before publishing.

Tested 9 Dec 2026, local build. Run: `npm install && npm run build` — **passed, 16 pages built in 2.59s** (after fixing 3 import-path errors: 404, calculators, blog slug — all `../../` vs `../../../`).

Build output (`dist/`): home, /calculators/ (index + 5 calculators), /blog/ (index + 3 posts), /about/, /contact/, /privacy-policy/, /affiliate-disclosure/, /404.html, /admin/index.html, /admin/config.yml, /robots.txt, /ads.txt, /favicon.svg, /sitemap-index.xml + /sitemap-0.xml. Total dist size 192K.

## Calculator logic tests

Logic lives in `src/lib/calculators.mjs` and is mirrored in each page's inline script. Tested with Node, 2 samples per calculator. All match the worked examples on the pages.

### Deck stain — smooth 300, rough 200 sq ft/gal, 10% waste
- Test 1: 16x12 ft deck, 20 ft railing, 3 steps, smooth, 2 coats.
  Area 192 + 50 + 12 = 254 sq ft. Gallons = 254/300 x 2 x 1.10 = **1.86 gal** (7.05 L). Buy 2 gallons. PASS — matches page example.
- Test 2: 12x12 ft deck, no railing/steps, rough, 1 coat.
  Area 144 sq ft. Gallons = 144/200 x 1 x 1.10 = **0.79 gal** (3.00 L). Buy 1 gallon. PASS.

### Wallpaper — strip method, 10% spare
- Test 1: wall 12x8 ft, 15 sq ft deduction, repeat 12 in, US roll 20.5 in x 33 ft.
  Strip length 9.33 ft, strips/roll 3, strips needed 8, **rolls 3**. PASS — matches page example.
- Test 2: wall 10x8 ft, plain (repeat 0), no deduction.
  Strip length 8.33 ft, strips/roll 3, strips needed 7, **rolls 3**. PASS.

### Paver — waste 5/10%, base 4-6 in, sand 1 in, ~100 lb/cu ft
- Test 1: patio 12x10 ft, 12x12 in pavers, 5% waste, base 4 in.
  Area 120 sq ft. **126 pavers, 2.00 tons base, 0.50 tons sand, 2 x 50 lb poly bags**. PASS — matches page example.
- Test 2: patio 20x12 ft, 6x9 in pavers, 10% waste, base 6 in.
  Area 240 sq ft. **704 pavers, 6.00 tons base, 1.00 ton sand, 3 poly bags**. PASS (640 x 1.10 = 704).

### Paint — 350 sq ft/gal, 10% waste
- Test 1: 400 sq ft, 2 coats. Gallons = 400/350 x 2 x 1.10 = **2.51 gal** (9.52 L). Buy 3 gallons. PASS — matches page example.
- Test 2: 250 sq ft, 1 coat. Gallons = 250/350 x 1 x 1.10 = **0.79 gal** (2.97 L). PASS.

### Concrete — 60 lb bag 0.45 cu ft, 80 lb bag 0.6 cu ft
- Test 1: slab 10x10 ft x 4 in. Volume 33.33 cu ft = **1.23 cu yd. 75 x 60 lb bags, 56 x 80 lb bags**. PASS — matches page example.
- Test 2: slab 20x12 ft x 6 in. Volume 120 cu ft = **4.44 cu yd. 267 x 60 lb bags, 200 x 80 lb bags**. PASS.

## CMS / admin checks
- `public/admin/index.html` exists, loads Sveltia CMS pinned `sveltia-cms@0.66.1` from jsDelivr CDN, `noindex` meta present.
- `public/admin/config.yml` parses as valid YAML (Python yaml check passed). Collections: blog, pages, calculators, settings (site, ads, affiliates). `base_url` is placeholder `__WORKER_URL__` — must be replaced after Worker deploy. `repo` is placeholder `YOUR_GITHUB_USERNAME/materialamounts.com` — must be replaced. No secrets in repo.
- `src/data/calculators.json` parses as valid JSON, 5 calculators.

## SEO checks
- Every page has title, meta description, canonical, Open Graph. Fixed a duplicated site name in titles during testing (`| Material Amounts | Material Amounts`).
- JSON-LD: FAQPage on deck stain, wallpaper, paver; HowTo on deck stain (present in built HTML).
- Sitemap: `dist/sitemap-index.xml` + `sitemap-0.xml` generated by @astrojs/sitemap. `robots.txt` points to sitemap.
- `ads.txt` is a placeholder only, no fake publisher ID. GA4 and AdSense fields are empty by default.

## Blog word counts (body text)
- How much deck stain: 1,110 words
- Wallpaper strip method: 1,279 words
- Paver base and sand: 1,235 words
- Note: two posts are slightly over the 800-1,200 target (by 35 and 79 words). Content is unique, with worked examples, FAQ and sources. Trimming is optional.

## Mobile / responsiveness
- CSS is plain, mobile-first, inlined in built HTML. Breakpoint `@media(max-width:640px)`: calculator 2-column rows collapse to 1 column, H1 shrinks, hero padding reduces.
- Layout uses `max-width:1060px`, `flex-wrap`, `grid auto-fit minmax(240px,1fr)`, inputs `width:100%`, images `max-width:100%`. No fixed-width elements found. No horizontal overflow expected; not tested in a live browser (no browser task in this session).

## Not tested live
- No live browser test of /admin login (needs GitHub OAuth App + deployed Worker, blocked — see DEPLOY-CHECKLIST.md).
- No live Cloudflare Pages deploy (needs owner's GitHub + Cloudflare accounts).
- Contact form is a placeholder (alerts that no message was sent) — no backend connected, by design.
