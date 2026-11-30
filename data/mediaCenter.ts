import type { MediaCenterContent, MediaPhoto, MediaStory } from "@/types";
import { initialProjects } from "@/data/projects";
import { defaultHomeContent } from "@/data/homeContent";

const EMPTY = { ar: "", tr: "", en: "" };

/** Success stories: the impact stories the home page already tells. */
const stories: MediaStory[] = defaultHomeContent.impactStories.map((story) => ({
  id: `media-${story.id}`,
  title: story.title,
  excerpt: story.description,
  body: { ...EMPTY },
  image: story.image,
  location: { ...EMPTY },
  date: "",
  projectSlug: story.projectSlug,
}));

/** Photos: the covers and galleries of the projects, without repeats. */
const photos: MediaPhoto[] = (() => {
  const seen = new Set<string>();
  const list: MediaPhoto[] = [];
  for (const project of initialProjects) {
    for (const image of [project.coverImage, ...project.gallery]) {
      if (!image || seen.has(image)) continue;
      seen.add(image);
      list.push({ id: `media-photo-${list.length + 1}`, image, caption: project.title });
    }
  }
  return list.slice(0, 12);
})();

/**
 * Default content of the media center while the admin has not saved it yet. Reports,
 * publications and videos start empty (there is nothing real to show); photos and stories
 * reuse what the site already publishes. Saving the media center in the admin replaces all of it.
 */
export const defaultMediaCenter: MediaCenterContent = {
  reports: [],
  publications: [],
  photos,
  videos: [],
  stories,
};
