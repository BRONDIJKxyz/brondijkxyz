// Encrypts a private HTML file into family.html (AES-256-GCM, key from PBKDF2).
// Usage: node scripts/encrypt_family.mjs [private/family.html] [output, default family.html]
// The password is asked for in the terminal and is never stored.
import { readFileSync, writeFileSync } from 'node:fs';
import { webcrypto as crypto } from 'node:crypto';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = process.argv[2] || root + 'private/family.html';
const output = process.argv[3] || root + 'family.html';
const iterations = 1_000_000;

function ask(question) {
  return new Promise(resolve => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl.question(question, answer => { rl.close(); process.stdout.write('\n'); resolve(answer.normalize('NFC')); });
    rl._writeToOutput = () => {}; // do not echo what is typed
  });
}

const html = readFileSync(source);
const local = [...html.toString().matchAll(/\b(?:src|href)=["'](?!https?:|data:|#|mailto:|tel:|\/\/|javascript:)([^"']+)/gi)].map(m => m[1]);
if (local.length) console.warn('Warning: these local files are not included or encrypted:', [...new Set(local)].join(', '));

const password = await ask('Password (at least 12 characters): ');
if (password.length < 12) { console.error('Too short: anyone can download the encrypted page and guess offline.'); process.exit(1); }
if (password !== await ask('Again: ')) { console.error('The passwords are different.'); process.exit(1); }

const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, html);
const b64 = x => Buffer.from(x).toString('base64');
const payload = JSON.stringify({ iterations, salt: b64(salt), iv: b64(iv), data: b64(data) });

const page = readFileSync(root + 'family.html', 'utf8');
const slot = /(<script type="application\/json" id="data">)[\s\S]*?(<\/script>)/;
if (!slot.test(page)) { console.error('No data slot found in family.html.'); process.exit(1); }
writeFileSync(output, page.replace(slot, (_, open, close) => open + payload + close));
console.log('Encrypted page written to', output);
