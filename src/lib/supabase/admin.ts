import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabaseServiceKey, supabaseUrl } from "@/lib/env";

let client: SupabaseClient | null = null;

/**
 * Client Supabase « service_role » : contourne la RLS.
 * Uniquement côté serveur — ne jamais l'importer dans un composant client.
 */
export function db(): SupabaseClient {
  if (!client) {
    client = createClient(supabaseUrl(), supabaseServiceKey(), {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}
