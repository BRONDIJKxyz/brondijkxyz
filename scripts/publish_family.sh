#!/usr/bin/env bash
# Puts private/family.html and the password from private/wachtwoord.txt on the server.
# Only hashes of the password and the link code are stored there. Run it after changing either file.
# New secret link (logs everyone out): delete private/familie-link.txt and run this again.
set -euo pipefail
cd "$(dirname "$0")/.."
dir=projects/family-chat
ssh -o BatchMode=yes devbox "umask 077; mkdir -p $dir/data; cat > $dir/data/family.new && mv $dir/data/family.new $dir/data/family.html" < private/family.html
[ -s private/familie-link.txt ] || (umask 077; echo "https://brondijk.xyz/family/#$(openssl rand -hex 24)" > private/familie-link.txt)
node -e '
const { randomBytes, scryptSync } = require("node:crypto");
const pw = require("node:fs").readFileSync("private/wachtwoord.txt", "utf8").trim().normalize("NFC");
if (pw.length < 12) { console.error("Password is too short (at least 12 characters)."); process.exit(1); }
const salt = randomBytes(16);
console.log(salt.toString("hex") + "." + scryptSync(pw, salt, 32, { N: 32768, r: 8, p: 1, maxmem: 64 << 20 }).toString("hex"));
const code = require("node:fs").readFileSync("private/familie-link.txt", "utf8").trim().split("#")[1] || "";
if (code.length < 32) { console.error("No code in private/familie-link.txt."); process.exit(1); }
console.log(require("node:crypto").createHash("sha256").update(code).digest("hex"));
' | ssh -o BatchMode=yes devbox "umask 077; cd $dir; read -r h; read -r l; [ \${#h} = 97 ] && [ \${#l} = 64 ] || exit 1
  grep -q ^SESSION_SECRET= .env || echo SESSION_SECRET=\$(openssl rand -hex 32) >> .env
  { grep -vE '^FAMILY_(PASSWORD|LINK)_HASH=' .env; echo FAMILY_PASSWORD_HASH=\$h; echo FAMILY_LINK_HASH=\$l; } > .env.new && mv .env.new .env
  docker compose up -d --build --force-recreate 2>&1 | tail -1"
echo "Tree and password are on the server."
