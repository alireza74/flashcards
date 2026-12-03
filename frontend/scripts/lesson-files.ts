/// <reference types="node" />
// Welche Lektionsdateien bearbeitet werden (cards:send, cards:check): die genannten Dateien oder alle .md im
// Eingang ../lektionen (ohne README.md und ohne Unterordner wie gesendet/, eingang/, bilder/).

import { existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

export const FRONTEND_DIR = path.resolve(__dirname, '..');
export const INBOX_DIR = path.resolve(FRONTEND_DIR, '..', 'lektionen');

export function lessonFiles(args: string[]): { files: string[]; fromInbox: boolean } {
  if (args.length > 0) return { files: args.map((file) => path.resolve(process.cwd(), file)), fromInbox: false };
  if (!existsSync(INBOX_DIR)) return { files: [], fromInbox: true };
  const files = readdirSync(INBOX_DIR)
    .filter((name) => name.toLowerCase().endsWith('.md') && name.toLowerCase() !== 'readme.md')
    .map((name) => path.join(INBOX_DIR, name))
    .filter((file) => statSync(file).isFile())
    .sort();
  return { files, fromInbox: true };
}
