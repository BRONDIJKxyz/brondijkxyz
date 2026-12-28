// Encrypts private/family.html into assets/family.bin, which family.html opens with a password.
// Usage: node scripts/encrypt_family.mjs [password file]
// Without a password file it asks for the password in the terminal.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { webcrypto as crypto } from 'node:crypto';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const clean = s => s.trim().normalize('NFC');

function ask(question) {
  return new Promise(resolve => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl.question(question, answer => { rl.close(); process.stdout.write('\n'); resolve(clean(answer)); });
    rl._writeToOutput = () => {}; // do not echo what is typed
  });
}

const passwordFile = process.argv[2];
const password = passwordFile ? clean(readFileSync(passwordFile, 'utf8')) : await ask('Password (at least 12 characters): ');
if (password.length < 12) { console.error('Too short: anyone can download the encrypted file and guess offline.'); process.exit(1); }
if (!passwordFile && password !== await ask('Again: ')) { console.error('The passwords are different.'); process.exit(1); }

const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 1000000 }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
// The chat token travels inside the encrypted tree, so only people with the password have it.
const tokenFile = root + 'private/chat-token.txt';
let html = readFileSync(root + 'private/family.html', 'utf8');
if (existsSync(tokenFile)) html = html.replace('<meta charset="UTF-8">', m => m + `<meta name="chat-token" content="${clean(readFileSync(tokenFile, 'utf8'))}">`);
const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, gzipSync(html, { level: 9 }));
writeFileSync(root + 'assets/family.bin', Buffer.concat([salt, iv, Buffer.from(data)]));
console.log('Written: assets/family.bin');
