/// <reference types="node" />
// Shared by the cloud scripts (cards:send, cards:delete): target server from the env file, sign-in with the
// normal account (only the session token is stored under ~/.karteikarten/, never the password), organization.

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';
import readline from 'node:readline';

import type { ExistingDeck } from '../src/features/flashcards/send/lesson-file';
import { FRONTEND_DIR } from './lesson-files';

export function readEnv(file: string): { url: string; key: string } {
  const full = path.resolve(FRONTEND_DIR, file);
  if (!existsSync(full)) {
    throw new Error(
      `${full} fehlt. Inhalt: EXPO_PUBLIC_SUPABASE_URL=... und EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=... (wie in der App)`,
    );
  }
  const values: Record<string, string> = {};
  for (const line of readFileSync(full, 'utf8').split(/\r?\n/)) {
    const match = /^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/.exec(line);
    if (match) values[match[1]] = match[2].replace(/^["']|["']$/g, '');
  }
  const url = values.EXPO_PUBLIC_SUPABASE_URL;
  const key = values.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error(`${full}: EXPO_PUBLIC_SUPABASE_URL oder EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY fehlt`);
  return { url, key };
}

export function ask(question: string, hidden = false): Promise<string> {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) {
      // Passwort nicht anzeigen: nur die Frage ausgeben, getippte Zeichen verschlucken
      const internal = rl as unknown as { _writeToOutput: (text: string) => void };
      internal._writeToOutput = (text: string) => {
        if (text.includes(question)) process.stdout.write(question);
      };
    }
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write('\n');
      resolve(answer.trim());
    });
  });
}

// ---------------------------------------------------------------------------
// Anmeldung (Sitzung je Server in ~/.karteikarten/)
// ---------------------------------------------------------------------------

export function sessionStorage(url: string) {
  const dir = path.join(homedir(), '.karteikarten');
  const file = path.join(dir, `session-${new URL(url).host.replace(/[^a-z0-9]+/gi, '_')}.json`);
  const read = (): Record<string, string> => {
    try {
      return JSON.parse(readFileSync(file, 'utf8')) as Record<string, string>;
    } catch {
      return {};
    }
  };
  const write = (data: Record<string, string>) => {
    mkdirSync(dir, { recursive: true });
    writeFileSync(file, JSON.stringify(data), { mode: 0o600 });
  };
  return {
    file,
    adapter: {
      getItem: (key: string) => read()[key] ?? null,
      setItem: (key: string, value: string) => write({ ...read(), [key]: value }),
      removeItem: (key: string) => {
        const data = read();
        delete data[key];
        write(data);
      },
    },
  };
}

async function signIn(client: SupabaseClient): Promise<string> {
  const { data } = await client.auth.getSession();
  if (data.session) {
    const { data: user, error } = await client.auth.getUser();
    if (!error && user.user) return user.user.id;
  }
  console.log('Anmeldung (wie in der App). Das Passwort wird nicht gespeichert.');
  const email = await ask('E-Mail: ');
  const password = await ask('Passwort: ', true);
  const { data: signedIn, error } = await client.auth.signInWithPassword({ email, password });
  if (error || !signedIn.user) throw new Error(`Anmeldung fehlgeschlagen: ${error?.message ?? 'unbekannt'}`);
  return signedIn.user.id;
}

/** Signs in and returns the client and the active organization of the user. */
export async function connect(
  env: { url: string; key: string },
  storage: ReturnType<typeof sessionStorage>,
): Promise<{ client: SupabaseClient; organizationId: string }> {
  const client = createClient(env.url, env.key, {
    auth: { storage: storage.adapter, persistSession: true, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const userId = await signIn(client);
  const { data: profile, error: profileError } = await client
    .from('profiles')
    .select('active_organization_id')
    .eq('id', userId)
    .single();
  const organizationId = profile?.active_organization_id as string | undefined;
  if (profileError || !organizationId) throw new Error('Keine Organisation gefunden - einmal in der App anmelden.');
  return { client, organizationId };
}

/** All decks of the organization (not deleted). */
export async function loadDecks(client: SupabaseClient, organizationId: string): Promise<ExistingDeck[]> {
  const result: ExistingDeck[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await client
      .from('decks')
      .select('id, parent_id, name, tier')
      .eq('organization_id', organizationId)
      .is('deleted_at', null)
      .order('id')
      .range(from, from + 999);
    if (error) throw new Error(`Bereiche lesen: ${error.message}`);
    result.push(...(data as ExistingDeck[]));
    if (data.length < 1000) return result;
  }
}
