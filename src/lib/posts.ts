import postData from "@/generated/posts.json";
import dailyData from "@/generated/daily.json";
import readingTime from "reading-time";

const compareDate = (a: string, b: string) => {
  const createdA = posts[a].front.date
    ? new Date(posts[a].front.date).getTime()
    : 0;
  const createdB = posts[b].front.date
    ? new Date(posts[b].front.date).getTime()
    : 0;

  return createdB - createdA;
};

const compareDailyDate = (a: string, b: string) => {
  const createdA = dailyPosts[a].front.date
    ? new Date(dailyPosts[a].front.date).getTime()
    : 0;
  const createdB = dailyPosts[b].front.date
    ? new Date(dailyPosts[b].front.date).getTime()
    : 0;

  return createdB - createdA;
};

// Blog Posts
const posts = postData as PostData;

let slugs = Object.keys(posts);
const publishedSlugs = slugs
  .filter((slug) => posts[slug].front.isPublish)
  .sort(compareDate);

// Get PublishedPosts
const newPosts: PostData = {};

publishedSlugs.forEach((slug) => {
  newPosts[slug] = posts[slug];
});

// Get series
const seriesInfo: { [key: string]: number } = {
  전체: 0,
};

publishedSlugs.forEach((slug) => {
  const seriesList = posts[slug].front.series;

  seriesInfo["전체"] += 1;

  seriesList.forEach((series) => {
    if (series in seriesInfo) {
      seriesInfo[series] += 1;
    } else {
      seriesInfo[series] = 1;
    }
  });
});

const dailyPosts = dailyData as PostData;
const dailySortedSlugs = Object.keys(dailyPosts).sort(compareDailyDate);

export function getPosts() {
  return posts;
}

export function getPublishedPosts() {
  return { published: newPosts, sortedSlugs: publishedSlugs };
}

export function getDailyPosts() {
  return { dailyPosts, dailySortedSlugs };
}

export function getAllSeries() {
  return seriesInfo;
}

// ---------------------------------------------------------------------------
// 클라이언트로 내려보낼 가벼운 데이터 (본문 content는 포함하지 않는다)
// ---------------------------------------------------------------------------

export const readMinutes = (content: string) =>
  Math.max(1, Math.ceil(readingTime(content).minutes));

/** 슬러그의 폴더 경로 ("/Projects/Ka1dyn Wiki/글" → ["Projects", "Ka1dyn Wiki"]) */
export const folderSegments = (slug: string) =>
  slug.split("/").filter(Boolean).slice(0, -1);

const buildVaultTree = (): VaultNode[] => {
  const root: VaultFolder = { kind: "folder", name: "", path: "", children: [], total: 0, published: 0 };

  Object.keys(posts).forEach((slug) => {
    const { front, content } = posts[slug];
    let cur = root;
    cur.total += 1;
    if (front.isPublish) cur.published += 1;

    folderSegments(slug).forEach((name) => {
      const path = `${cur.path}/${name}`;
      let next = cur.children.find(
        (c): c is VaultFolder => c.kind === "folder" && c.name === name,
      );
      if (!next) {
        next = { kind: "folder", name, path, children: [], total: 0, published: 0 };
        cur.children.push(next);
      }
      next.total += 1;
      if (front.isPublish) next.published += 1;
      cur = next;
    });

    cur.children.push({
      kind: "note",
      slug,
      title: front.title,
      isPublish: front.isPublish,
      date: front.date,
      minutes: readMinutes(content),
      description: front.isPublish ? front.description : "",
    });
  });

  // 폴더 먼저: 출판글이 많은 폴더부터, 같으면 이름순. 메모는 작성일순.
  const sortTree = (nodes: VaultNode[]) => {
    nodes.sort((a, b) => {
      if (a.kind !== b.kind) return a.kind === "folder" ? -1 : 1;
      if (a.kind === "folder" && b.kind === "folder")
        return b.published - a.published || a.name.localeCompare(b.name);
      const da = new Date((a as VaultNote).date || 0).getTime();
      const db = new Date((b as VaultNote).date || 0).getTime();
      return da - db;
    });
    nodes.forEach((n) => n.kind === "folder" && sortTree(n.children));
  };
  sortTree(root.children);

  return root.children;
};

const vaultTree = buildVaultTree();

export function getVaultTree() {
  return vaultTree;
}

export function getVaultStats() {
  const slugs = Object.keys(posts).sort(compareDate);
  const latest = slugs[0];
  return {
    total: slugs.length,
    published: publishedSlugs.length,
    latestSlug: latest,
    latestDate: latest ? posts[latest].front.date : undefined,
  };
}

/** 글 끝 내비게이션: 첫 번째 시리즈의 글 목록(오래된 순)과 이전/다음 글 */
export interface SeriesNav {
  name: string;
  items: { slug: string; title: string }[];
  index: number;
  prev?: { slug: string; title: string };
  next?: { slug: string; title: string };
}

/** 출판된 글이 속한 모든 시리즈 (frontmatter 순서). 1편짜리 시리즈도 포함한다. */
export function getSeriesNavs(slug: string): SeriesNav[] {
  const post = posts[slug];
  if (!post?.front.isPublish) return [];

  return (post.front.series ?? []).map((name) => {
    const items = publishedSlugs
      .filter((s) => posts[s].front.series.includes(name))
      .sort((a, b) => -compareDate(a, b)) // 오래된 순
      .map((s) => ({ slug: s, title: posts[s].front.title }));
    const index = items.findIndex((i) => i.slug === slug);
    return {
      name,
      items,
      index,
      prev: index > 0 ? items[index - 1] : undefined,
      next: index < items.length - 1 ? items[index + 1] : undefined,
    };
  });
}

/** 시리즈가 없는 글: 같은 폴더의 다른 메모 */
export function getFolderSiblings(slug: string) {
  const folder = folderSegments(slug).join("/");
  return Object.keys(posts)
    .filter((s) => s !== slug && folderSegments(s).join("/") === folder)
    .sort(compareDate)
    .slice(0, 5)
    .map((s) => ({ slug: s, title: posts[s].front.title, isPublish: posts[s].front.isPublish }));
}
