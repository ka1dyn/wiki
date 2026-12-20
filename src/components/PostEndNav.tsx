import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getFolderSiblings, getPosts, getSeriesNav } from "@/lib/posts";
import { cn } from "@/lib/utils";

/**
 * 글 끝 내비게이션 (글 끝의 빈 공간을 대신한다).
 * - 시리즈 글: 시리즈 목록 + 이전/다음
 * - 시리즈가 없는 글: 같은 폴더의 다른 메모
 */
export default function PostEndNav({ slug }: { slug: string }) {
  const posts = getPosts();
  const series = getSeriesNav(slug);

  if (series) {
    const prev = series.prev ? posts[series.prev].front.title : null;
    const next = series.next ? posts[series.next].front.title : null;

    return (
      <nav aria-label={`${series.name} 시리즈`} className="flex flex-col gap-3.5">
        <div className="rounded-[10px] border border-border bg-card px-6 sm:px-7 py-6">
          <div className="mb-3 flex items-baseline justify-between gap-4">
            <h2 className="text-lg font-bold">
              <Link
                href={`/blog/published?series=${encodeURIComponent(series.name)}`}
                className="hover:text-primary-text"
              >
                {series.name} 시리즈
              </Link>
            </h2>
            <span className="text-[13px] text-muted-foreground tabular-nums">
              {series.items.length}편
            </span>
          </div>
          <ol>
            {series.items.map((item, i) => {
              const current = item.slug === slug;
              return (
                <li
                  key={item.slug}
                  className="flex items-baseline gap-3.5 border-t border-border py-2 text-[15px]"
                >
                  <span className="min-w-3.5 text-muted-foreground tabular-nums">{i + 1}</span>
                  {current ? (
                    <span aria-current="page" className="flex-1 font-semibold">
                      {item.title}
                    </span>
                  ) : (
                    <Link href={`/blog${item.slug}`} className="flex-1 hover:text-primary-text">
                      {item.title}
                    </Link>
                  )}
                  {current && (
                    <span className="text-[12.5px] text-primary-text whitespace-nowrap">
                      지금 읽는 글
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </div>

        {(prev || next) && (
          <div className="grid gap-3.5 sm:grid-cols-2">
            {series.prev && prev ? (
              <PagerLink href={`/blog${series.prev}`} label="이전 글" title={prev} dir="prev" />
            ) : (
              <span className="hidden sm:block" />
            )}
            {series.next && next && (
              <PagerLink href={`/blog${series.next}`} label="다음 글" title={next} dir="next" />
            )}
          </div>
        )}
      </nav>
    );
  }

  const siblings = posts[slug] ? getFolderSiblings(slug) : [];
  if (siblings.length === 0) return null;

  return (
    <nav aria-label="같은 폴더의 메모" className="rounded-[10px] border border-border bg-card px-6 sm:px-7 py-6">
      <h2 className="mb-3 text-lg font-bold">같은 폴더의 메모</h2>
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

function PagerLink({
  href,
  label,
  title,
  dir,
}: {
  href: string;
  label: string;
  title: string;
  dir: "prev" | "next";
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group rounded-[10px] border border-border bg-card px-5 py-4 transition-colors hover:border-border-strong",
        dir === "next" && "sm:text-right",
      )}
    >
      <span
        className={cn(
          "flex items-center gap-1 text-[12.5px] text-muted-foreground",
          dir === "next" && "sm:justify-end",
        )}
      >
        {dir === "prev" && <ArrowLeft className="size-3.5" aria-hidden />}
        {label}
        {dir === "next" && <ArrowRight className="size-3.5" aria-hidden />}
      </span>
      <span className="mt-0.5 block font-serif text-base font-bold group-hover:text-primary-text">
        {title}
      </span>
    </Link>
  );
}
