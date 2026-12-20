import Link from "next/link";
import { Folder } from "lucide-react";
import { folderSegments, getFolderSiblings, getPosts, getSeriesNavs } from "@/lib/posts";
import SeriesTabs from "./SeriesTabs";

/**
 * 글 끝 내비게이션 (글 끝의 빈 공간을 대신한다).
 * - 시리즈 글: 시리즈 목록 + 이전/다음 (여러 시리즈면 탭)
 * - 시리즈가 없는 글: 같은 폴더의 다른 메모
 */
export default function PostEndNav({ slug }: { slug: string }) {
  const posts = getPosts();
  const series = getSeriesNavs(slug);

  if (series.length > 0) return <SeriesTabs series={series} />;

  const siblings = posts[slug] ? getFolderSiblings(slug) : [];
  if (siblings.length === 0) return null;

  return (
    <nav aria-label="같은 폴더의 메모" className="rounded-[10px] border border-border bg-card px-6 sm:px-7 py-6">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-lg font-bold">같은 폴더의 메모</h2>
        <span className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground">
          <Folder className="size-3.5" aria-hidden />
          {folderSegments(slug).join(" / ")}
        </span>
      </div>
      <ul>
        {siblings.map((s) => (
          <li key={s.slug} className="flex items-center gap-3 border-t border-border py-2 text-[15px]">
            <Link href={`/blog${s.slug}`} className="flex-1 hover:text-primary-text">
              {s.title}
            </Link>
            {s.isPublish && (
              <>
                <span className="size-1.5 rounded-full bg-primary" aria-hidden />
                <span className="sr-only">(출판된 글)</span>
              </>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
