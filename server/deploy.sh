#!/usr/bin/env bash
# Publishes main to the folder Caddy serves. Runs every minute on the devbox (brondijk-site.timer).
# Installed by hand in ~/projects/brondijk-site, so a push never changes what the server executes.
set -euo pipefail
cd "$(dirname "$0")"
[ -d repo ] || git clone -q --depth 1 --branch main https://github.com/BRONDIJKxyz/brondijkxyz.git repo
git -C repo fetch -q --depth 1 origin main
new=$(git -C repo rev-parse origin/main)
[ "$new" = "$(cat published 2>/dev/null || true)" ] && exit 0
git -C repo reset -q --hard origin/main
mkdir -p www
rsync -rt --delete --delay-updates --chmod=D755,F644 \
  --exclude='.*' --exclude='*.md' --exclude='*.py' --exclude=/CNAME --exclude=/requirements.txt \
  --exclude=/scripts --exclude=/server --exclude=/family-chat --exclude=/family.html --exclude=/assets/family.bin \
  repo/ www/
echo "$new" > published
echo "Published $new"
