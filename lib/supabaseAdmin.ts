import { createClient } from "@supabase/supabase-js";

// SERVER ONLY. The service role key bypasses row level security; importing this module from
// browser code would ship the key in the JavaScript bundle, so fail loudly if that ever happens.
if (typeof window !== "undefined") {
  throw new Error("lib/supabaseAdmin.ts must never be imported from browser code");
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://auxdpgqqlcrpmdzjgnky.supabase.co";

function buildClient() {
  // Never hard-code this key: the repository is public. It comes from .env.local / the host's env.
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceRoleKey) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set; the admin API needs it (see README.md)");
  }
  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

type AdminClient = ReturnType<typeof buildClient>;

let client: AdminClient | undefined;

/**
 * The client is built on first use, not when this module is imported. `next build` imports every
 * API route to read its settings, and a build machine that does not hold the secret (Cloudflare
 * Workers Builds) must still be able to build; the running site reads the key from its own env.
 */
export const supabaseAdmin: AdminClient = new Proxy({} as AdminClient, {
  get(_target, property) {
    client ??= buildClient();
    const value = Reflect.get(client, property, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
