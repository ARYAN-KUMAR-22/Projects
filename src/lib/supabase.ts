import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { DB, Row } from './sync';

// Set these in .env.local (see .env.example). Both are safe to ship in a browser app:
// the publishable/anon key only allows what the row-level security rules allow.
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY) as string | undefined;

export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null;
export const cloudEnabled = supabase !== null;

/** Adapter from the sync engine's small DB interface to supabase-js. */
export function supabaseDB(client: SupabaseClient): DB {
  return {
    async upsert(table, rows, onConflict, ignoreDuplicates) {
      // Risk flags are insert-only under row-level security, so use a plain insert that skips duplicates.
      const { error } = await client.from(table).upsert(rows, { onConflict, ignoreDuplicates });
      if (error) throw new Error(`${table}: ${error.message}`);
    },
    async remove(table, match: Row) {
      const { error } = await client.from(table).delete().match(match);
      if (error) throw new Error(`${table}: ${error.message}`);
    },
    async selectAll(table) {
      const out: Row[] = [];
      for (let from = 0; ; from += 1000) {
        const { data, error } = await client.from(table).select('*').range(from, from + 999);
        if (error) throw new Error(`${table}: ${error.message}`);
        out.push(...(data as Row[]));
        if (!data || data.length < 1000) return out;
      }
    },
  };
}
