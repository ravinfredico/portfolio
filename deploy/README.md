# Deploying to the VPS (Docker)

The site runs as two containers: `web` (the Next.js server) and `nginx` (port 80/443, gzip, HTTPS later).
Tested locally with this compose file: home, case pages, 404, robots, sitemap and CV download, at 9 screen sizes.

## First deploy (no domain yet: the site runs on the VPS IP over plain HTTP)

On the VPS (Docker and the compose plugin installed):

```bash
git clone https://github.com/ravinfredico/portfolio.git
cd portfolio/deploy
cp .env.example .env
nano .env                       # SITE_URL=http://<your VPS IP>   (GITHUB_TOKEN optional, see below)
mkdir -p private
# copy your CV from your computer (run this on your computer, not the VPS):
#   scp Ravin_Fredico_CV.pdf <user>@<VPS IP>:~/portfolio/deploy/private/
docker compose up -d --build    # first build takes a few minutes
docker compose ps               # web should become "healthy"
```

Open `http://<VPS IP>`. If it does not load, check the firewall allows port 80 (`sudo ufw allow 80,443/tcp`).

## Updating after a new commit

```bash
cd ~/portfolio/deploy && ./update.sh
```

## Live GitHub calendar (optional)

Without a token the Shipping record shows the 29 Nov 2026 snapshot. For hourly live data, create a fine-grained
token at github.com → Settings → Developer settings → Fine-grained tokens, with **no repository access** and no
permissions (public profile data needs none), put it in `.env` as `GITHUB_TOKEN=...`, then `docker compose up -d`.
To count private work, turn on GitHub → Settings → Public profile → "Include private contributions".

## When the domain exists: HTTPS

1. Point the domain's A record (and `www`) at the VPS IP; wait until `ping your-domain` shows it.
2. Set `SITE_URL=https://your-domain` in `.env`, then `docker compose up -d --build` (the URL is built into the pages).
3. Issue the certificate (nginx must be running on port 80):
   ```bash
   docker run --rm -v "$PWD/certbot/www:/var/www/certbot" -v "$PWD/certbot/conf:/etc/letsencrypt" \
     certbot/certbot certonly --webroot -w /var/www/certbot -d your-domain -d www.your-domain \
     --email you@example.com --agree-tos --no-eff-email
   ```
4. `cp nginx-https.conf.example nginx.conf`, replace `YOUR_DOMAIN` with the domain, then `docker compose restart nginx`.
5. Renewal (certificates last 90 days): add a monthly cron job on the VPS:
   ```
   0 3 1 * * cd ~/portfolio/deploy && docker run --rm -v "$PWD/certbot/www:/var/www/certbot" -v "$PWD/certbot/conf:/etc/letsencrypt" certbot/certbot renew -q && docker compose restart nginx
   ```

## What is never committed

`deploy/.env`, `deploy/private/` (the CV, it has a phone number) and `deploy/certbot/` are gitignored.
