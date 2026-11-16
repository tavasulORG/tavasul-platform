/** Hosts next/image may optimise, as configured in next.config.ts (images.remotePatterns). */
const OPTIMIZED_HOSTS = [/(^|\.)supabase\.co$/i, /^images\.unsplash\.com$/i, /^molhamteam\.com$/i];

/**
 * True for the site's own files and for hosts next/image is configured for. An address typed in
 * the admin that points somewhere else must be shown as it is (unoptimized), otherwise next/image
 * refuses it and the whole page errors in development.
 */
export function canOptimize(src: string): boolean {
  if (src.startsWith("/")) return true;
  try {
    return OPTIMIZED_HOSTS.some((pattern) => pattern.test(new URL(src).hostname));
  } catch {
    return false;
  }
}
