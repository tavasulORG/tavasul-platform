import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

/**
 * How OpenNext runs the site on Cloudflare Workers (see "Hosting" in README.md).
 *
 * The public pages are prerendered at build time and read their content from Supabase in the
 * browser, so the server never has to refresh them. They are served from the files of the build
 * without starting the Next.js server, which keeps each request cheap. The pages with a [slug]
 * or [id] and the admin API still run on demand.
 */
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
