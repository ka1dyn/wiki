import type { Metadata } from "next";
import { listPageMeta } from "@/lib/site";
import BreadCrumbUpdater from "@/components/BreadCrumbUpdater";
import PostRow from "@/components/PostRow";
import { getDailyPosts, readMinutes } from "@/lib/posts";

export const metadata: Metadata = listPageMeta(
  "일상",
  "평소의 생각이나 일상을 담은 글 목록입니다.",
  "/blog/daily",
);

export default function Page() {
  const { dailyPosts, dailySortedSlugs } = getDailyPosts();

  return (
    <div className="flex flex-col">
      <BreadCrumbUpdater path={"/Daily"} />

      <h1 className="flex items-baseline gap-3 text-4xl font-bold tracking-[-0.02em]">
        일상
        <span className="font-sans text-[15px] font-medium tracking-normal text-muted-foreground tabular-nums">
          {dailySortedSlugs.length}편
        </span>
      </h1>
      <p className="mt-2.5 text-muted-foreground">
        평소의 생각이나 일상을 담은 글입니다.
      </p>

      {dailySortedSlugs.length > 0 ? (
        <ul className="mt-7 border-t border-border-strong">
          {dailySortedSlugs.map((slug) => {
            const post = dailyPosts[slug];
            const href = `/blog/${encodeURIComponent(slug.replace("/", ""))}`;

            return (
              <PostRow
                key={slug}
                href={href}
                title={post.front.title}
                description={post.front.description}
                date={post.front.date}
                minutes={readMinutes(post.content)}
              />
            );
          })}
        </ul>
      ) : (
        <div className="py-20 text-center text-muted-foreground">
          아직 등록된 일상 글이 없습니다.
        </div>
      )}
    </div>
  );
}
