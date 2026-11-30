import { MediaCenter } from "@/components/media/MediaCenter";

/**
 * Media center: reports, publications, photos, videos and success stories on one page. Each
 * section has an id (#reports, #publications, #photos, #videos, #stories) that the cards in the
 * cover link to. Content comes from site_settings (key = "media"), edited in the admin under
 * "المركز الإعلامي"; data/mediaCenter.ts is the fallback. Copy is in the media* keys of data/translations.ts.
 */
export default function MediaPage() {
  return <MediaCenter />;
}
