/**
 * Builds test expectations from the generated content data (src/generated).
 * The same rules as src/lib/posts.ts are reproduced here, so tests keep working when posts change.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

interface Front {
  title: string;
  date: string;
  category: string;
  series: string[];
  recommended: boolean;
  isPublish: boolean;
}
type PostMap = Record<string, { front: Front; content: string }>;

// package.json has "type": "module", so __dirname is not available
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file: string): PostMap =>
  JSON.parse(readFileSync(path.join(root, "src/generated", file), "utf8"));

const byDateDesc = (map: PostMap) => (a: string, b: string) =>
  new Date(map[b].front.date || 0).getTime() - new Date(map[a].front.date || 0).getTime();

export const posts = read("posts.json");
export const daily = read("daily.json");

/** Published posts, newest first (same as getPublishedPosts().sortedSlugs) */
export const published = Object.keys(posts)
  .filter((s) => posts[s].front.isPublish)
  .sort(byDateDesc(posts));

export const dailySlugs = Object.keys(daily).sort(byDateDesc(daily));

export const recommended = published.filter((s) => posts[s].front.recommended);

/** Series name → published posts in that series */
export const seriesMap = published.reduce<Record<string, string[]>>((acc, slug) => {
  for (const name of posts[slug].front.series) (acc[name] ??= []).push(slug);
  return acc;
}, {});

/** Post detail URL path (decoded) */
export const postPath = (slug: string) => `/blog${slug}`;

/** Address to pass to page.goto (encoded per segment) */
export const postUrl = (slug: string) =>
  "/blog" + slug.split("/").map((seg) => encodeURIComponent(seg)).join("/");

export const titleOf = (slug: string) => (posts[slug] ?? daily[slug]).front.title;
