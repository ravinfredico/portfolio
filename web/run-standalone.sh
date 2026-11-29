#!/bin/sh
# Local check of the production build: copies static files next to the standalone server and starts it on :3000.
set -e
cd "$(dirname "$0")"
rm -rf .next/standalone/public .next/standalone/.next/static
cp -r public .next/standalone/public
cp -r .next/static .next/standalone/.next/static
cd .next/standalone && PORT=${PORT:-3000} HOSTNAME=${HOSTNAME:-127.0.0.1} exec node server.js
