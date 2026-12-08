// After "expo export --platform web": move dist/assets/node_modules to dist/assets/vendor
// and rewrite the references in the exported files.
// Reason: "wrangler pages deploy" does not upload folders named node_modules. Without this step
// the SQLite WebAssembly file and the expo-router icons are missing on Cloudflare Pages
// (the server answers with index.html instead -> "module doesn't start with '\0asm'").
import { existsSync, readdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const distDir = join(import.meta.dirname, '..', 'dist');
const fromDir = join(distDir, 'assets', 'node_modules');
const toDir = join(distDir, 'assets', 'vendor');
const FROM_PATH = '/assets/node_modules/';
const TO_PATH = '/assets/vendor/';
const TEXT_EXTENSIONS = ['.js', '.html', '.json', '.css', '.map'];

if (!existsSync(fromDir)) {
  console.log('No dist/assets/node_modules folder - nothing to move.');
  process.exit(0);
}
if (existsSync(toDir)) {
  console.error('dist/assets/vendor already exists - run a fresh export first.');
  process.exit(1);
}

renameSync(fromDir, toDir);

function listFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? listFiles(path) : [path];
  });
}

let changedFiles = 0;
for (const file of listFiles(distDir)) {
  if (!TEXT_EXTENSIONS.some((extension) => file.endsWith(extension))) continue;
  const content = readFileSync(file, 'utf8');
  if (!content.includes(FROM_PATH)) continue;
  writeFileSync(file, content.split(FROM_PATH).join(TO_PATH));
  changedFiles += 1;
}

console.log(`Moved assets/node_modules to assets/vendor, updated references in ${changedFiles} file(s).`);
