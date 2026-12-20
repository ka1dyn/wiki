import type { MetadataRoute } from "next";
import { getDailyPosts, getPosts } from "@/lib/posts";
import { postPath, SITE_URL } from "@/lib/site";

// 미출판 메모도 공개 페이지이므로 모두 싣는다
export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getPosts();
  const { dailyPosts } = getDailyPosts();
  const all = { ...posts, ...dailyPosts };

  const entries = Object.entries(all).map(([slug, { front }]) => ({
    url: `${SITE_URL}${postPath(slug)}`,
    lastModified: front.date ? new Date(front.date) : undefined,
    priority: front.isPublish ? 0.8 : 0.5,
  }));

  return [
    { url: SITE_URL, priority: 1 },
    { url: `${SITE_URL}/blog/published`, priority: 0.9 },
    { url: `${SITE_URL}/blog/daily`, priority: 0.6 },
    ...entries,
  ];
}
