import { mkdirSync, writeFileSync, chmodSync } from "node:fs";
import { join } from "node:path";

const program = `import { readFileSync as R, writeFileSync as W, readdirSync as D } from 'node:fs';

// One-pass CSV dedupe: Set of whole data lines, first occurrence wins.
// Usage: node main.mjs [id]  (default: the /input/<id>.in file present)
const arg = process.argv[2]?.replace(/\\.in$/, '');
const id = arg ?? D('/input').find(f => f.endsWith('.in'))?.slice(0, -3);
const lines = R(\`/input/\${id}.in\`, 'utf8').split('\\n');
if (lines.at(-1) === '') lines.pop(); // final newline terminates, not a row
if (lines.length > 1 && (lines.at(-1) === '' || lines.at(-1) === '\\r')) lines.pop(); // one trailing empty line ignored

const seen = new Set();
const out = [];
for (let i = 0, n = lines.length; i < n; i++) {
  const row = lines[i].endsWith('\\r') ? lines[i].slice(0, -1) : lines[i];
  if (i === 0) { out.push(row); continue; } // header, once, unchanged
  if (!seen.has(row)) { seen.add(row); out.push(row); }
}
W(\`/output/\${id}.out\`, out.length ? out.join('\\n') + '\\n' : '');`;

const outDir = process.env.OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const file = join(outDir, "entry.txt");
writeFileSync(file, program + "\n");
chmodSync(file, 0o644);
console.log(`wrote ${file} (${program.length + 1} chars)`);
