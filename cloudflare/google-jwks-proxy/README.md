# Google JWKS proxy (Cloudflare Worker)

Google returns **403** for `www.googleapis.com/oauth2/v3/certs` from Iran IPs.
This Worker runs on Cloudflare’s edge (outside Iran), fetches Google’s certs, and
serves them to your VPS.

## 1. Create / log in to Cloudflare

1. Go to https://dash.cloudflare.com and sign up (free plan is enough).
2. You do **not** need to move `kidytoy.ir` DNS to Cloudflare for the
   `*.workers.dev` URL. Custom domain is optional later.

## 2. Install Wrangler and deploy

On your laptop (or any machine outside Iran):

```bash
cd cloudflare/google-jwks-proxy
npm install -g wrangler
wrangler login
wrangler deploy
```

Wrangler prints a URL like:

```text
https://kidytoy-google-jwks-proxy.<your-subdomain>.workers.dev
```

Your certs URL is:

```text
https://kidytoy-google-jwks-proxy.<your-subdomain>.workers.dev/oauth2/v3/certs
```

## 3. Test from the VPS

```bash
curl -I "https://kidytoy-google-jwks-proxy.<your-subdomain>.workers.dev/oauth2/v3/certs"
# expect HTTP/2 200

curl -s "https://kidytoy-google-jwks-proxy.<your-subdomain>.workers.dev/oauth2/v3/certs" | head
# expect JSON with "keys": [...]
```

## 4. Configure the apps

**Frontend** (`.env.production` / PM2 env):

```env
GOOGLE_JWKS_URL=https://kidytoy-google-jwks-proxy.<your-subdomain>.workers.dev/oauth2/v3/certs
```

**Backend** (`appsettings.Production.json`):

```json
"Authentication": {
  "Google": {
    "ClientId": "your-client-id.apps.googleusercontent.com",
    "JwksUrl": "https://kidytoy-google-jwks-proxy.<your-subdomain>.workers.dev/oauth2/v3/certs"
  }
}
```

Restart frontend + API, then try Google login again.

## Optional: custom domain

In Cloudflare Dashboard → Workers → your worker → Triggers → Custom Domain
(e.g. `google-jwks.kidytoy.ir`). Requires the zone on Cloudflare.
