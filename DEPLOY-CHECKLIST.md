# Deploy checklist — what Usman must provide

The code is built and tested locally. Nothing is deployed yet, nothing is bought, no account was created in Muse's name. Usman must do these steps in his own accounts.

## 1. GitHub (his account)
- [ ] GitHub username / account (existing or new, in his name)
- [ ] New repo, e.g. `materialamounts.com`, in his account
- [ ] Push the code in `site/` to that repo (or tell Muse the repo name so the push steps can be given)

## 2. Cloudflare (his account, his email)
- [ ] Cloudflare account in his name/email
- [ ] Cloudflare Pages project connected to the GitHub repo
  - Build command: `npm run build`
  - Output directory: `dist`
  - Root directory: `site` (if applicable — see README)

## 3. Domain
- [ ] Buy `materialamounts.com` himself (not yet confirmed bought)
  - Recommended: Cloudflare Registrar, $11.17/yr at time of writing
  - GoDaddy domain-only also works, renewal is higher
- [ ] Add it as a custom domain in Cloudflare Pages (`materialamounts.com` + `www.materialamounts.com`)

## 4. CMS auth (after deploy)
- [ ] GitHub OAuth App in his GitHub account
  - Homepage: `https://materialamounts.com`
  - Callback: `https://YOUR-WORKER-URL/callback`
  - Client ID + Client Secret — enter as Cloudflare Worker secrets only, never in chat, never in the repo
- [ ] Cloudflare Worker deployed from `auth-worker/` in his Cloudflare account
- [ ] `public/admin/config.yml`: replace `__WORKER_URL__` with the Worker URL and `thedesignsworkshop-hue/materialamounts.com` with the real repo, commit, redeploy
- [ ] Log in at `https://materialamounts.com/admin` with his GitHub account

## 5. After launch (optional, later)
- [ ] Google Search Console: add property, verify, submit sitemap `https://materialamounts.com/sitemap-index.xml`
- [ ] Google Analytics 4: create property in his Google account, add Measurement ID in CMS Site settings
- [ ] AdSense: apply only after real content + traffic; add client ID and ad code in CMS only after approval. No approval guaranteed.
- [ ] Affiliate programmes: join in his own name only when ready; add links in CMS Affiliates.
- [ ] Contact form backend: connect a free form service (Formspree / Cloudflare Worker) — currently a placeholder, no message is sent.

## Blocked until Usman provides
- GitHub account / repo name
- Cloudflare account
- Domain `materialamounts.com` (bought or not — not confirmed)
- GitHub OAuth App + Worker URL (for /admin login)
