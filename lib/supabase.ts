import { createClient } from "@supabase/supabase-js";
import { SUPABASE_PROXY_ENABLED, SUPABASE_PROXY_PATH } from "@/lib/assets";

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://auxdpgqqlcrpmdzjgnky.supabase.co";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF1eGRwZ3FxbGNycG1kempnbmt5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI0MDk0MDEsImV4cCI6MjEwNzk4NTQwMX0.HEIR0-Sn0s84nJ7pArCG4wDTHTa6OvxlIO7S_hIZ48k";

/**
 * The admin's live-preview iframe loads the public site in the same browser context as
 * the admin itself. Giving that copy its own (non-persisted) auth storage keeps the two
 * Supabase clients from sharing one session slot.
 */
const inPreviewFrame =
  typeof window !== "undefined" && window.self !== window.top && new URLSearchParams(window.location.search).get("preview") === "1";

const inBrowser = typeof window !== "undefined";

/**
 * In the browser every call goes to the site's own origin (`/_sb/...`), which Next forwards to
 * Supabase. Visitors on networks that block supabase.co therefore still get the content, and
 * the admin can still sign in. On the server the project URL is used directly.
 */
const useProxy = inBrowser && SUPABASE_PROXY_ENABLED;
const clientUrl = useProxy ? `${window.location.origin}${SUPABASE_PROXY_PATH}` : supabaseUrl;

/** The default storage key is derived from the URL's host; pin it so sessions survive the URL change. */
const projectRef = new URL(supabaseUrl).hostname.split(".")[0];
const authStorageKey = `sb-${projectRef}-auth-token`;

/** Falls back to the direct project URL if the site cannot forward requests (no proxy on this host). */
const proxyOrigin = useProxy ? `${window.location.origin}${SUPABASE_PROXY_PATH}` : "";

async function resilientFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const original = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  if (!useProxy || !original.startsWith(proxyOrigin)) return fetch(input, init);

  const direct = `${supabaseUrl}${original.slice(proxyOrigin.length)}`;
  try {
    const response = await fetch(input, init);
    const html = (response.headers.get("content-type") ?? "").includes("text/html");
    // An HTML answer means the host has no /_sb route (the app's own 404 page), not a Supabase reply.
    if (!(html && response.status >= 400)) return response;
  } catch {
    // The site itself did not answer; the direct address is the only thing left to try.
  }
  return fetch(direct, init);
}

function buildClient() {
  return createClient(clientUrl, supabaseAnonKey, {
    auth: inPreviewFrame
      ? { storageKey: "sb-tawasul-preview", persistSession: false, autoRefreshToken: false }
      : { storageKey: authStorageKey },
    global: useProxy ? { fetch: resilientFetch } : undefined,
  });
}

// One client per document, even if the dev bundler evaluates this module more than once.
const globalRef = globalThis as typeof globalThis & { __tawasulSupabase?: ReturnType<typeof buildClient> };

export const supabase = globalRef.__tawasulSupabase ?? (globalRef.__tawasulSupabase = buildClient());
