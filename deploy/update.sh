#!/bin/sh
# Pull the latest code and rebuild/restart the site. Run on the VPS from the repo's deploy/ folder:  ./update.sh
set -e
cd "$(dirname "$0")"
git pull --ff-only
docker compose up -d --build
docker image prune -f >/dev/null
docker compose ps
