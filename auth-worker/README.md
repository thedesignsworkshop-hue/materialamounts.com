# Sveltia CMS auth worker — Cloudflare Worker OAuth proxy for GitHub
# This is the standard Decap/Sveltia pattern: the Worker holds the GitHub OAuth
# client secret as a Worker secret. It is NEVER committed to the repo.

# Deploy (in YOUR Cloudflare account, from this folder):
#   npm install -g wrangler   (or npx wrangler)
#   wrangler login
#   wrangler secret put GITHUB_CLIENT_ID
#   wrangler secret put GITHUB_CLIENT_SECRET
#   wrangler deploy
# Then set base_url in public/admin/config.yml to the Worker URL shown after deploy.

# GitHub OAuth App (in YOUR GitHub account):
#   Settings > Developer settings > OAuth Apps > New OAuth App
#   Homepage URL: https://materialamounts.com
#   Authorization callback URL: https://YOUR-WORKER-URL/callback
# Use the Client ID / Client Secret from that app as the Worker secrets above.
# Single-author fallback: if you do not want OAuth yet, use Sveltia local_backend
# with a local dev server, or a GitHub personal access token in a local-only
# config — never commit a token.
