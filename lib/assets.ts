/**
 * Same-origin route that forwards to the Supabase project (see `rewrites` in next.config.ts).
 *
 * Some networks block *.supabase.co. Routing the browser's calls and the uploaded files through
 * the site's own domain means a visitor only ever has to reach the site itself.
 */
export const SUPABASE_PROXY_PATH = "/_sb";

const DIRECT_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://auxdpgqqlcrpmdzjgnky.supabase.co";

/** Set NEXT_PUBLIC_SUPABASE_PROXY=off on a host that cannot forward requests (static hosting). */
export const SUPABASE_PROXY_ENABLED = process.env.NEXT_PUBLIC_SUPABASE_PROXY !== "off";

let directHost = "";
try {
  directHost = new URL(DIRECT_URL).host;
} catch {
  directHost = "";
}

/**
 * Public Storage URLs of this project (`https://<ref>.supabase.co/storage/v1/...`) become
 * `/_sb/storage/v1/...`. Any other address, including local `/images/...` files, is returned
 * untouched. Use it wherever a raw <img>, <video> or <a download> receives an uploaded file;
 * `next/image` already fetches remote files on the server and does not need it.
 */
export function assetUrl(src: string | undefined | null): string {
  if (!src) return "";
  if (!SUPABASE_PROXY_ENABLED || !directHost) return src;
  try {
    const url = new URL(src);
    if (url.host === directHost && url.pathname.startsWith("/storage/")) {
      return `${SUPABASE_PROXY_PATH}${url.pathname}${url.search}`;
    }
  } catch {
    // Relative path or not a URL: nothing to rewrite.
  }
  return src;
}
