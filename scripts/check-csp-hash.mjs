// Comprueba que el script inline de www/index.html esté permitido por la CSP de firebase.json.
// Si Angular cambia ese script y el hash queda viejo, la app se publicaría sin estilos.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const html = readFileSync('www/index.html', 'utf8');
const csp = JSON.parse(readFileSync('firebase.json', 'utf8'))
  .hosting.headers.flatMap((rule) => rule.headers)
  .find((header) => header.key === 'Content-Security-Policy').value;

const inline = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
const missing = inline
  .map((code) => `'sha256-${createHash('sha256').update(code).digest('base64')}'`)
  .filter((hash) => !csp.includes(hash));

if (missing.length) {
  console.error(`La CSP de firebase.json no permite estos scripts inline: ${missing.join(', ')}`);
  process.exit(1);
}
console.log(`CSP: ${inline.length} script(s) inline permitido(s).`);
