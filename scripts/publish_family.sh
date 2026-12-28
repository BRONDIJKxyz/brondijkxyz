#!/usr/bin/env bash
# Puts private/family.html and the password from private/wachtwoord.txt on the server.
# Only a hash of the password is stored there. Run it after changing either file.
set -euo pipefail
cd "$(dirname "$0")/.."
dir=projects/family-chat
ssh -o BatchMode=yes devbox "umask 077; mkdir -p $dir/data; cat > $dir/data/family.new && mv $dir/data/family.new $dir/data/family.html" < private/family.html
node -e '
const { randomBytes, scryptSync } = require("node:crypto");
const pw = require("node:fs").readFileSync("private/wachtwoord.txt", "utf8").trim().normalize("NFC");
if (pw.length < 12) { console.error("Password is too short (at least 12 characters)."); process.exit(1); }
const salt = randomBytes(16);
console.log(salt.toString("hex") + "." + scryptSync(pw, salt, 32, { N: 32768, r: 8, p: 1, maxmem: 64 << 20 }).toString("hex"));
' | ssh -o BatchMode=yes devbox "umask 077; cd $dir; read -r h; [ \${#h} = 97 ] || exit 1
  grep -q ^SESSION_SECRET= .env || echo SESSION_SECRET=\$(openssl rand -hex 32) >> .env
  { grep -v ^FAMILY_PASSWORD_HASH= .env; echo FAMILY_PASSWORD_HASH=\$h; } > .env.new && mv .env.new .env
  docker compose up -d --build --force-recreate 2>&1 | tail -1"
echo "Tree and password are on the server."
