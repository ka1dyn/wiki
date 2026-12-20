import type { Metadata } from "next";
import { listPageMeta } from "@/lib/site";
import BreadCrumbUpdater from "@/components/BreadCrumbUpdater";
import CategorySelect from "@/components/CategorySelect";
import PostRow from "@/components/PostRow";
import { getAllSeries, getPublishedPosts, readMinutes } from "@/lib/posts";
import { cn } from "@/lib/utils";
import Link from "next/link";

export const metadata: Metadata = listPageMeta(
  "글",
  "메모 중에서 다듬어 공개한 글 목록입니다.",
  "/blog/published",
);

const PER_PAGE = 10;

const listHref = (series: string, category: string, page = 1) => {
  const params = new URLSearchParams();
  if (series !== "전체") params.set("series", series);
  if (category !== "전체") params.set("category", category);
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return `/blog/published${qs ? `?${qs}` : ""}`;
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; series?: string; page?: string }>;
}) {
  const params = await searchParams;
  const category = params.category || "전체";
  const series = params.series || "전체";

  const { published, sortedSlugs } = getPublishedPosts();
  const seriesInfo = getAllSeries();

  const inCategory = sortedSlugs.filter((slug) => {
    const { category: c, recommended } = published[slug].front;
    return (
      category === "전체" ||
      (category === "추천" && recommended) ||
      category === c
    );
  });
  const slugs = inCategory.filter(
    (slug) =>
      series === "전체" || published[slug].front.series.includes(series),
  );

  // 시리즈 칩의 숫자는 현재 카테고리 기준으로 센다 (전체 = 카테고리에 맞는 글 수)
  const seriesCounts = Object.keys(seriesInfo).reduce<Record<string, number>>(
    (acc, name) => {
      acc[name] =
        name === "전체"
          ? inCategory.length
          : inCategory.filter((slug) =>
              published[slug].front.series.includes(name),
            ).length;
      return acc;
    },
    {},
  );

  const totalPages = Math.max(1, Math.ceil(slugs.length / PER_PAGE));
  const page = Math.min(Math.max(1, Number(params.page) || 1), totalPages);
  const pageSlugs = slugs.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const isFiltered = series !== "전체" || category !== "전체";

  return (
    <div className="flex flex-col">
      <BreadCrumbUpdater path={"/Published"} />

      <h1 className="flex items-baseline gap-3 text-4xl font-bold tracking-[-0.02em]">
        글
        <span className="font-sans text-[15px] font-medium tracking-normal text-muted-foreground tabular-nums">
          {slugs.length}편
        </span>
      </h1>
      <p className="mt-2.5 text-muted-foreground">
        {series !== "전체"
          ? `${series} 시리즈의 글입니다.`
          : "메모 중에서 다듬어 공개한 글입니다."}
      </p>

      <div className="mt-7 flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 border-y border-border">
        <nav
          aria-label="시리즈"
          className="flex flex-wrap items-center gap-1.5"
        >
          <span className="mr-1.5 text-[13px] text-muted-foreground">
            시리즈
          </span>
          {Object.keys(seriesInfo).map((name) => {
            const count = seriesCounts[name];
            const active = series === name;
            const empty = count === 0 && !active;
            return (
              <Link
                key={name}
                href={listHref(name, category)}
                aria-current={active ? "page" : undefined}
                scroll={false}
                className={cn(
                  "rounded-full px-[11px] py-[5px] text-sm transition-colors",
                  active
                    ? "bg-foreground text-card"
                    : empty
                      ? "text-muted-foreground/50 hover:bg-primary/8"
                      : "text-muted-foreground hover:bg-primary/8 hover:text-foreground",
                )}
              >
                {name}
                <span className="ml-1.5 text-xs opacity-75 tabular-nums">
                  {count}편
                </span>
              </Link>
            );
          })}
        </nav>
        <CategorySelect series={series} category={category} />
      </div>

      {pageSlugs.length > 0 ? (
        <ul>
          {pageSlugs.map((slug) => {
            const { front, content } = published[slug];
            return (
              <PostRow
                key={slug}
                href={`/blog${slug}`}
                title={front.title}
                description={front.description}
                date={front.date}
                minutes={readMinutes(content)}
                category={front.category}
              />
            );
          })}
        </ul>
      ) : (
        <div className="py-20 text-center text-muted-foreground">
          조건에 맞는 글이 없습니다.
          {isFiltered && (
            <Link
              href="/blog/published"
              className="ml-2 text-primary-text underline underline-offset-4"
            >
              필터 초기화
            </Link>
          )}
        </div>
      )}

      {totalPages > 1 && (
        <nav aria-label="페이지" className="mt-10 flex justify-center gap-1">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
            <Link
              key={n}
              href={listHref(series, category, n)}
              aria-current={n === page ? "page" : undefined}
              className={cn(
                "min-w-9 h-9 px-2 grid place-items-center rounded-md text-sm tabular-nums",
                n === page
                  ? "bg-foreground text-card font-semibold"
                  : "text-muted-foreground hover:bg-primary/8 hover:text-foreground",
              )}
            >
              {n}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
