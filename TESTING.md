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
## Internal linking audit — 9 Dec 2026

Link map built from dist HTML (18 indexable pages). No orphan pages: the nav/footer on
every page links to home, calculators index, all 5 calculators, blog, about, contact,
privacy, terms and affiliate disclosure, so every page has 19 raw inbound links. The
real gaps were contextual (in-content) links, now fixed:
- Paint calculator: generic "read the guides" → specific link to the paint guide
  (/blog/how-much-paint-do-i-need/, anchor is the guide title).
- Concrete calculator: same fix → specific link to the concrete guide, paver guide kept.
- Blog template ([...slug].astro): new "Related guides" block on every post — up to 3
  other posts, shared-tag first, then the rest, plus "See all calculators".
  Verified in dist: all 5 posts show the block.
- In-body cross-links added (Sources section, natural sentences): deck post → paver
  guide + calculator; wallpaper post → paint guide + calculator; paver post →
  concrete guide + calculator; paint post → wallpaper guide + calculator (deck link
  already there); concrete post already linked paver guide + calculator.
- Calculators index: added a line linking to the blog index and the two newest
  guides (paint, concrete).
- Blog index: added "Every guide has a matching free calculator. See all calculators."
- Contact: added "you may already find the answer in our calculators or guides".
- Affiliate disclosure: was the only page with 0 in-main links; added "The calculators
  on this site are free to use either way."
- About already linked all 5 calculators, blog, terms and contact. Privacy links only
  to contact (acceptable for a legal page); terms links to affiliate, privacy, contact.
- Anchor text: post/calculator titles and natural phrases only; no "click here", no
  keyword stuffing (checked in dist).
- After fixes: 0 missing internal page links in dist (favicon.svg and /_astro/*.css
  are assets that exist on disk), 1 H1 per indexable page, sitemap 18 URLs.
- Backlink strategy file: workspace/goals/launch-materialamounts-com-calculator-website/backlink-strategy.md
  — 20 targets, all "not contacted", GitHub PR spec, 3 draft outreach emails (not sent).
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
- How much paint do I need: 2,141 words (whole file incl. frontmatter/tables; longer than the ~1,200-word existing posts because the brief required a brand coverage table, a common-room table, a UK worked example, UK tin sizes, ceilings/trim/primer and FAQ — all substantive, no filler)
- How much concrete do I need: 2,058 words (whole file incl. frontmatter/tables; longer for the same reason: slab table, bags-per-yard table, bags-vs-ready-mix rule, UK cubic metres/25 kg bags, footings/post holes, FAQ)
- Note: two posts are slightly over the 800-1,200 target (by 35 and 79 words). Content is unique, with worked examples, FAQ and sources. Trimming is optional.

## New blog guides — 9 Dec 2026 (local only, NOT pushed or deployed)
- `src/content/blog/how-much-paint-do-i-need.md` — target "how much paint do I need". Worked examples match the calculator exactly: 400 sq ft, 2 coats, 350 sq ft/gal, 10% waste = 2.51 gal, buy 3 gal / 9.5 L; 12x12 ft room, 1 door + 2 windows = 333 sq ft = 2.09 gal; UK 4 x 3.5 m bedroom = 32.6 sq m = 5.4 L at 12 sq m/L. Brand coverage verified by web search against makers' data sheets (SW 350-400, BM Regal 400-450, Aura 350-400, Behr 250-400, primer 200-300 typical); labelled as data-sheet figures for smooth primed surfaces, tin is final authority. Room table recomputed in Python (10x10/12x12/12x14/14x16, 8 ft ceilings, 350 sq ft/gal, 10% waste). UK tin table at 12 sq m/L, 2 coats.
- `src/content/blog/how-much-concrete-do-i-need.md` — target "how much concrete do I need". Worked examples match the calculator exactly: 10x10 ft x 4 in = 33.33 cu ft = 1.23 cu yd, 56 x 80 lb / 75 x 60 lb bags (62 x 80 lb with 10% waste); 20x12 ft x 6 in = 120 cu ft = 4.44 cu yd, 200 x 80 lb / 267 x 60 lb. Bag yields verified against QUIKRETE data sheet (40 lb 0.30, 60 lb 0.45, 80 lb 0.60 cu ft; 45/60/90 per cu yd). Slab table recomputed in Python. UK: 25 kg bag ~0.012 cu m (sources range 0.011-0.0125, labelled approximate, check the sack), 0.94 cu m slab = ~79 bags; shed base 2.4 x 1.8 m x 100 mm = 0.43 cu m = ~36 bags; post hole 300 mm x 600 mm minus post = 0.036 cu m, 2-3 Postcrete bags per post (sources disagree 1-4; hedged, check the bag). Plan-file figure "25 kg = 0.018 cu m / 56 per m3" was NOT used — it conflicts with the density-based figures from multiple UK sources.
- Build: 19 pages, sitemap includes both new posts (now 5 blog posts), 1 H1 per post, Article JSON-LD present, all internal links in both posts resolve (16 links each, 0 missing).

## US/UK toggle tests — 9 Dec 2026 (Bug 1 fix)

Before the fix, paint/wallpaper/paver/concrete toggles reset every field to the
page defaults, discarding an edited value (e.g. paint 800 sq ft → UK showed
37.16 sq m, the 400 default converted, and back to US showed 400). Each of
the four now stores canonical US values internally, exactly like deck-stain
already did, converts from them on every toggle, and restores them exactly
on toggle back to US. A metric edit stores the unrounded US equivalent.
UK results are metric-first; US output is byte-identical to before.

Tested with a Node fake-DOM harness (`/tmp/test-toggles.mjs`) that runs each
page's real inline script plus the shared Base script: **59 checks, 0 failed**.

- Paint: 800 sq ft → UK 74.32 sq m, Buy leads "19.0 litres", coverage
  "350 sq ft/gal (8.6 sq m/L)", area "74.3 sq m (800 sq ft)", preset label
  "Medium room · 37.2 sq m" → US back to 800 exactly, "5.03 gallons",
  preset label "400 sq ft". Metric edit 74.32 sq m → US 799.97 (74.32 sq m
  is genuinely 799.97 sq ft), result still 5.03 gal. Slider in UK: value
  74.32, max rescaled 2000 → 185.81, end label "185.81"; back to US max 2000.
- Wallpaper: 15 ft wall → 4 rolls → UK ww 4.57, wh 2.44, ded 1.39, rep
  30.48, rw 52.07, rl 10.06; strip length "2.84 m (9.33 ft)", wall area
  metric-first; ded label "sq m", rep/roll-width labels "cm" → US back to
  15 / 8 / 15 / 12 / 20.5 / 33 exactly, 4 rolls.
- Paver: 20 ft → 210 pavers → UK l 6.10, w 3.05, area "18.6 sq m
  (200 sq ft)", base depth "102 mm (4 in)" → US back to 20 / 10 exactly,
  210 pavers.
- Concrete: 20 ft → 2.47 cu yd → UK l 6.10, Buy "1.89 cubic metres
  (2.47 cubic yards)", volume "1.89 cu m (66.7 cu ft)", depth "102 mm
  (4 in)" → US back to 20 exactly, 2.47 cu yd.
- Deck (regression, unchanged logic): 20 ft → 2.21 gal → UK 6.10 m,
  "8.4 litres", slider max rescaled 40 → 12.19 → US back to 20 exactly,
  2.21 gal.
- Presets: Base preset handler already switches to US first when in UK
  mode; verified working for all five calculators (preset values are US
  units and are no longer read as metres). Preset labels now also show
  the active unit on the four fixed pages.
- Sliders: Base now rescales each slider's range and end labels by the
  input's `data-uk-factor` (ft→m 0.3048, sq ft→sq m 0.092903, in→cm 2.54)
  on toggle, and restores the US range on toggle back.
- Defaults still match the worked examples: paint 400 sq ft / 2 coats =
  2.51 gal, wallpaper 12×8 ft = 3 rolls, paver 12×10 ft = 126 pavers,
  concrete 10×10×4 in = 1.23 cu yd / 75×60 lb / 56×80 lb bags,
  deck 16×12 ft = 1.86 gal. Formulas, defaults, URLs, SEO meta and
  JSON-LD unchanged.

## Contrast fix — 9 Dec 2026 (Bug 2)

PageSpeed Accessibility flagged pale grey text. Two variables darkened in
`src/styles/global.css`, design (forest green + amber) unchanged:
- `--faint` #8a978d → #55645a: breadcrumb, unit labels ("sq ft"), range
  end labels, field hints/tips. Contrast on #f6f8f4: 2.85:1 → **5.85:1**;
  on white: **6.26:1**. Passes 4.5:1.
- `--accent-2` #c77f0a → #8a5a00: header/footer brand "Amounts" text
  (its only use). Contrast on white: 3.25:1 → **5.93:1**. Passes 4.5:1.
- `--muted` #57685d already passed (5.93:1 on white) and was left alone.
- Verified in the built CSS bundle (`dist/_astro/*.css`).

## Mobile / responsiveness
- CSS is plain, mobile-first, inlined in built HTML. Breakpoint `@media(max-width:640px)`: calculator 2-column rows collapse to 1 column, H1 shrinks, hero padding reduces.
- Layout uses `max-width:1060px`, `flex-wrap`, `grid auto-fit minmax(240px,1fr)`, inputs `width:100%`, images `max-width:100%`. No fixed-width elements found. No horizontal overflow expected; not tested in a live browser (no browser task in this session).

## Not tested live
- No live browser test of /admin login (needs GitHub OAuth App + deployed Worker, blocked — see DEPLOY-CHECKLIST.md).
- No live Cloudflare Pages deploy (needs owner's GitHub + Cloudflare accounts).
- Contact form is a placeholder (alerts that no message was sent) — no backend connected, by design.

## Content / design / styling review — 9 Dec 2026 (NOT pushed yet — GitHub write approval expired 9 Dec 00:08 PKT, retry needs parent approval)
- Checked: live site vs local dist (14 of 18 pages byte-identical before fixes; the 4 diffs were blog-list ordering only), all 5 calculators, all 5 blog posts, about/contact/privacy/affiliate/terms, Base layout, global.css, SEO titles/descriptions, H1s, JSON-LD, internal links.
- Audit script (/tmp/audit.cjs): titles 24–93 chars, descriptions 93–157 chars, exactly 1 H1 per indexable page, canonicals correct, all JSON-LD parses, 0 missing internal links. Remaining 3 "fails" are false positives: 404 has no JSON-LD by design, and the search inputs' HTML placeholder attributes match the word "placeholder".
- Calculator tests (src/lib/calculators.mjs): 11/11 PASS — deck 1.86/2.79 gal, wallpaper 3 rolls / 8 strips, paver 126 / 2.0 tons, paint 2.51 gal, concrete 1.23/4.44 cu yd, bags 75/56.
- Fixes (formulas untouched): (1) concrete guide "12,000 lb" → "16,000 lb" (267 × 60 lb); (2) paint guide UK figures — short answer "5 L + 1 L" alternative removed (only 6 L, need is 9.5 L at the calculator's US rate), UK example now adds 10% waste (5.4 → 6.0 L), and the text now says UK mode converts units but keeps the US 350 sq ft/gal coverage while UK emulsion covers ~12 sq m/L; (3) privacy policy now states GA4 IS enabled (G-FRFZ52HEHF) with an opt-out link, AdSense still off; (4) contact page no longer leaks "See README.md" and the alert/hint are user-facing; (5) homepage hero stat "10% waste already included" → "5–10% spare included" (paver defaults to 5%, concrete adds none); (6) homepage trust line "nothing is sent anywhere" → "the numbers you type are never sent to us" (GA4 sends page views); (7) wallpaper deduction field now says it changes the wall area shown, not the roll count; (8) blog listing order is now deterministic (pubDate desc, then slug) — all 5 posts share pubDate 2026-12-09, so the old date-only sort produced different orders on different builds, which is why live and local blog lists disagreed; (9) blog index stray <p> moved out of the .grid; (10) astro.config.mjs stale "placeholder" comment fixed.
- Left alone: formulas and unit conversions (paver/concrete UK mode still shows US short tons and US 60/80 lb bags — needs Usman's decision, see report); no og:image / Twitter card (needs a 1200×630 PNG, needs Usman); contact form still has no backend (needs Formspree or an email address from Usman); no design-system change — forest green + amber, CSS untouched.
- Build: `npm run build` passed, 19 pages, sitemap still 18 URLs.

## Safe-fixes pass — 9 Dec 2026 (Usman approved 10:36 PKT)
- Applied review items H1, H2, H6, H7, H8 (wording), H9, H10, H12, H13, H14, H15, M1–M8, M10–M24, L1–L4, L6, L7, L9, L11, L13–L17. NOT applied (need Usman): H3 contact form, H4 concrete waste selector, H5 paint UK 12 sq m/L formula, H11 author identity, L5/L10.
- Formulas unchanged (src/lib/calculators.mjs untouched). Display-only changes: paint US hero now shows cans, UK tin wording, paver UK tonnes, concrete cu ft 2 dp, wallpaper strip 1 dp.
- Build: 19 pages, sitemap 18 URLs, all titles <=60 chars, 1 H1 per indexable page, 404 noindex, HowTo on all 5 calculators, admin config.yml valid YAML.
- Calculator tests (Node, src/lib/calculators.mjs): 11/11 PASS — deck 1.86/2.79 gal, wallpaper 3 rolls, paver 126, paint 2.51 gal, concrete 1.23 cu yd, bags 75/56; display math: paint cans 3, deck UK 2 x 5 L tins, paver 2.0 tons = 1.81 tonnes.
- All inline scripts parse (node --check). No live browser test in this session; visual check still needed before relying on the deploy.

## Paint room-size presets + table — 9 Dec 2026, PUBLISHED LIVE
- Paint calculator presets changed from generic Small 250 / Medium 400 / Large 600 sq ft to standard room sizes: Small bedroom 10x10 (320 sq ft), Double bedroom 12x12 (384, new default, active), Primary bedroom 14x16 (480), Living room 16x20 (576). All 2 coats.
- New "Common room sizes at a glance" table on /calculators/paint/ with the same 5 rooms, 1-coat and 2-coat gallons, buy amounts; numbers match the paint guide's table exactly (guide gained the 16x20 row too: 576 sq ft, 1.81 / 3.62 gal, buy 4 gallons).
- CORRECTION before publish: the table's original "buy" amounts mixed quart buys (2 gal + 1 qt) with whole-gallon buys, contradicting the calculator's whole-gallon rule (Math.ceil) and the worked example/FAQ (buy 3 gal for 12x12). Fixed to whole gallons throughout, both on the calculator page and in the guide: 2.01 / 2.41 / 2.61 gal -> 3 gal, 3.02 / 3.62 gal -> 4 gal. Guide paragraph updated to state the whole-gallon rule, with a quart only as an option if you already have the same paint.
- Worked example, visible FAQ and FAQ JSON-LD now use the 12x12 room: 384 sq ft, 2.41 gal for 2 coats, buy 3 gallons. Meta description now mentions standard room sizes.
- All figures use the site formula (350 sq ft/gal, 2 coats, 10% waste, 8 ft walls, gross wall area). Verified against src/lib/calculators.mjs: 2.01 / 2.41 / 2.61 / 3.02 / 3.62 gal, all match the table.
- Note: the old "paint 2.51 gal" page-default sample in the notes above is now a lib-only sample (400 sq ft input); the page default is 384 sq ft / 2.41 gal. Formulas unchanged.
- Build: `npm run build` passed, 19 pages. JSON-LD parses, 1 H1, sitemap still 18 URLs. Pushed to GitHub commit a2b5c47fad71264b0fb5063af0d9a197b563df61 ("Paint calculator: standard room-size presets and common room sizes table, whole-gallon buy amounts"). Cloudflare Worker materialamounts-com version 13 deployed 9 Dec 2026 10:41 UTC (wrangler source), live verified: presets, default 384, table with whole-gallon buys (3x 3 gal, 2x 4 gal), guide 16x20 row, all pages 200.

## CMS improvement — 9 Dec 2026 (local only, not pushed)
- Schema (src/content/config.ts): optional featuredImage, category, seoTitle, seoDescription, focusKeyword, secondaryKeywords, canonicalUrl, ogTitle, ogDescription, socialImage, noindex (default false), scheduledDate. All existing posts build unchanged.
- CMS (public/admin/config.yml): blog fields grouped with labels/hints — featured image, category select, flat SEO fields (labelled "SEO — ..."), scheduled publish date with hiding hint. Pages collection gained the same SEO fields. Ads file now has 5 placements (name, location select, enabled, status select, code), master switch still OFF. New "AdSense readiness" file (src/data/adsense.json): applicationStatus "not applied", approvalStatus "not approved", pendingRequirements/policyIssues empty, improvements list = real readiness items. Never claims approval.
- Wiring (src/pages/blog/[...slug].astro + Base.astro): seoTitle/seoDescription used for title/meta, canonicalUrl, ogTitle/ogDescription/og:image, noindex meta, featured image shown, updatedDate in byline and dateModified in Article JSON-LD. Related guides, internal links unchanged.
- Scheduling (src/lib/blog.ts): only scheduledDate hides a post — pubDate is never used for filtering (deck-stain-coverage-per-gallon.md pubDate 2026-12-10 is live). Future scheduledDate excludes the post from getStaticPaths (URL 404s), blog index, homepage and related guides; @astrojs/sitemap only lists built pages, so it is out of the sitemap too.
- Scheduling test: temporary post scheduledDate 2027-06-01 — build stayed 20 pages, sitemap 19 URLs, 0 mentions anywhere in dist (blog index, homepage, related guides). Test post deleted before finishing; tree has exactly the 6 real posts.
- Verification: build 20 pages in ~3-4s, sitemap 19 URLs, 1 H1 on every indexable page, 0 missing internal links, no ad code rendered in dist (ads.json not imported by any page), calculator samples exact — deck 1.86 gal, wallpaper 3 rolls, paver 126, paint 2.51 gal, concrete 1.23 cu yd / 75x60 / 56x80.
- Guide: cms-guide.md explains Draft / In review / Ready, scheduling, SEO fields, ads and AdSense readiness, and what Sveltia cannot do (no custom dashboard homepage — collections list IS the dashboard; no in-CMS traffic stats; scheduled posts go live at the next build after their date).
- Not tested live: /admin login flow (needs GitHub OAuth, unchanged), Sveltia rendering of the new fields in the browser (YAML valid, fields use standard Sveltia widgets).
