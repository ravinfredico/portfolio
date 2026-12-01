# Putting the site online (Tencent Cloud Lighthouse, or any Ubuntu server)

Containers: `web` (the Next.js site), `orchestra` (Agent Orchestra replay page), `scribe` (Scribe & Critic demo,
off until you turn it on) and `caddy` (the front door on ports 80/443; it turns on HTTPS by itself once you have a
domain). Demos live under paths on the same address (`/orchestra/`, `/scribe/`), so they work before you have a
domain. Note: Caddy was not run in the session that wrote this (Docker Hub limits); if step 7 fails,
`docker compose logs caddy` shows why.

Commands marked **[your computer]** run in a terminal on your laptop (Windows: PowerShell; Mac: Terminal).
Commands marked **[server]** run on the server after you log in to it.

## 1. Buy the server

Tencent Cloud → Lighthouse → buy:
- **Region: Singapore or Jakarta.** Not a mainland China region (those need an ICP licence).
- **Image: Ubuntu 24.04 LTS** (or 22.04). A plain OS image, not an app image.
- **Plan:** 2 GB RAM or more.
- **Login:** choose **SSH key** if offered (see step 2 first); otherwise set a password and add the key in step 4.

Write down the server's **public IP**.

## 2. Make an SSH key (once) [your computer]

```bash
ssh-keygen -t ed25519 -C "ravin-laptop"
```
Press Enter for the default location; a passphrase is a good idea. Your public key is in
`~/.ssh/id_ed25519.pub` (Windows: `C:\Users\<you>\.ssh\id_ed25519.pub`). In the Lighthouse console:
**SSH Keys → Create / Import key**, paste the contents of that `.pub` file, and **bind it to the server**.
Never share the file without `.pub` (that one is private).

## 3. Open the firewall in the console

Lighthouse → your server → **Firewall**: make sure these are allowed from all sources:
`TCP 22` (SSH), `TCP 80` (HTTP), `TCP 443` (HTTPS), `UDP 443` (faster HTTPS). Add any that are missing.

## 4. Log in [your computer]

```bash
ssh ubuntu@YOUR_SERVER_IP
```
(Type `yes` the first time.) If you used a password instead of a key, add the key now so step 5 can switch
passwords off, from **[your computer]**:
`ssh-copy-id ubuntu@YOUR_SERVER_IP`  (Windows PowerShell:
`type $env:USERPROFILE\.ssh\id_ed25519.pub | ssh ubuntu@YOUR_SERVER_IP "mkdir -p ~/.ssh && cat >> ~/.ssh/authorized_keys"`)

## 5. Set up the server (once) [server]

```bash
git clone https://github.com/ravinfredico/portfolio.git
cd portfolio/deploy
sudo bash setup-server.sh
exit
```
This updates Ubuntu, turns on automatic security updates, adds 2 GB of swap, sets the firewall, adds fail2ban,
installs Docker and (when your key is in place) turns off password logins. Then log back in:
`ssh ubuntu@YOUR_SERVER_IP`.

## 6. Settings and your CV [server], then [your computer]

```bash
cd ~/portfolio/deploy
cp .env.example .env
nano .env          # set SITE_URL=http://YOUR_SERVER_IP  (leave SITE_ADDRESS=:80 for now). Ctrl+O, Enter, Ctrl+X
mkdir -p private
```
Upload the CV from **[your computer]** (from the folder where the PDF is):
```bash
scp Ravin_Fredico_CV.pdf ubuntu@YOUR_SERVER_IP:~/portfolio/deploy/private/
```
To update the CV later, run the same `scp` with the new file (same file name). No restart needed; visitors get
the new one within an hour.

## 7. Start the site [server]

```bash
cd ~/portfolio/deploy
docker compose up -d --build      # the first build takes about 5-10 minutes on a 2 GB server
docker compose ps                 # web should say "healthy"
```
Open `http://YOUR_SERVER_IP` in your browser.

If the page doesn't load:
- `docker compose logs caddy --tail 50` and `docker compose logs web --tail 50` show what went wrong.
- Check the console firewall (step 3).

## Project demos

| Demo | Address | Cost | On by default |
|---|---|---|---|
| Agent Orchestra replay | `/orchestra/` | Free (static recording, no model calls) | Yes |
| Scribe & Critic | `/scribe/` | Uses your Gemini key (rate-limited) | No |

**Turn on Scribe & Critic** [server]:
1. Make a Gemini key at aistudio.google.com/apikey in a Google Cloud project **without billing**. On the free tier
   the worst case is the demo pausing for the day; it can never create a bill.
2. In `.env`: set `GEMINI_API_KEY=...`, and remove the `#` in front of `COMPOSE_PROFILES=scribe` and
   `SCRIBE_DEMO_URL=/scribe/`. Optional: `SCRIBE_PASSWORD=` to make it private, and the per-visitor and daily limits.
3. `docker compose up -d --build`. The Scribe card on the portfolio gets a "Live demo" link.

The demos are built straight from their GitHub repos (`main` branch) when you run `docker compose up -d --build`.

## Updating after new commits [server]

```bash
cd ~/portfolio/deploy && ./update.sh
```

## Adding your domain (HTTPS is automatic)

1. At your domain registrar, add two **A records** pointing to the server IP: `@` and `www`.
   Wait until `ping your-domain.com` shows the server IP (minutes to a few hours).
2. On the server, edit `.env`:
   ```
   SITE_URL=https://your-domain.com
   SITE_ADDRESS=your-domain.com, www.your-domain.com
   DOMAIN=your-domain.com
   ```
3. `docker compose up -d --build`. Caddy gets the certificate by itself and renews it. Open `https://your-domain.com`.

## Analytics (Umami, self-hosted)

Visits per page (each case study, `/orchestra/`, `/scribe/`), where visitors came from, and clicks on Download CV,
LinkedIn/GitHub and project links. No cookies, so no cookie banner. Dashboard: `https://stats.<your-domain>`.

1. [server] In `.env`, create the two secrets (random, never typed by hand):
   `echo "UMAMI_DB_PASSWORD=$(openssl rand -hex 24)" >> .env && echo "UMAMI_APP_SECRET=$(openssl rand -hex 32)" >> .env`
2. [server] `docker compose up -d umami` (Umami is only on the server's 127.0.0.1:3001 at this point).
3. [your computer] `ssh -N -L 3001:127.0.0.1:3001 ubuntu@YOUR_SERVER_IP`, open http://localhost:3001 and log in with
   **admin / umami**. Change the password straight away (Settings → Profile), then Settings → Websites → Add website
   (domain `your-domain.com`) and copy its **Website ID**. Stop the tunnel with Ctrl+C.
4. DNS: an A record `stats` → the server IP. Then `sites/umami.caddy` serves the dashboard at `stats.<DOMAIN>`.
5. [server] In `.env`: `UMAMI_SRC=https://stats.your-domain.com/script.js` and `UMAMI_WEBSITE_ID=<the ID>`, then
   `docker compose up -d --build`.

## Live GitHub calendar (optional)

Without a token the Shipping record shows the 29 Nov 2026 snapshot. For hourly live data: github.com → Settings →
Developer settings → Fine-grained tokens → generate one with **no repository access** (public data needs no
permissions), put it in `.env` as `GITHUB_TOKEN=...`, then `docker compose up -d`. To count private work, turn on
GitHub → Settings → Public profile → "Include private contributions".

## Backups

- Lighthouse console → **Snapshots**: take one after setup and before big changes (they're free within the quota).
- The site itself has no database; the CV and `.env` are the only files that aren't in git, so keep copies.

## Never committed

`deploy/.env` and `deploy/private/` (the CV) are gitignored. Don't paste passwords or tokens into chats or issues.
