import BreadCrumbUpdater from "@/components/BreadCrumbUpdater";
import {
  folderSegments,
  getAllSeries,
  getPosts,
  getPublishedPosts,
  getVaultStats,
  getVaultTree,
  readMinutes,
} from "@/lib/posts";
import { ancestorsOf, dateFormat } from "@/lib/utils";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import HeroBackground from "@/components/HeroBackground";
import HeroVault from "@/components/HeroVault";
import OpenNotesButton from "@/components/OpenNotesButton";
import PostCard from "@/components/PostCard";
import PostRow from "@/components/PostRow";

export default function Page() {
  const posts = getPosts();
  const { published, sortedSlugs } = getPublishedPosts();
  const stats = getVaultStats();
  const tree = getVaultTree();
  const seriesCount = Object.keys(getAllSeries()).length - 1;

  const recommendedSlugs = sortedSlugs.filter((s) => published[s].front.recommended);
  // 추천 글과 겹치지 않게
  const recentSlugs = sortedSlugs.filter((s) => !published[s].front.recommended).slice(0, 3);

  // 히어로 트리는 대표 글이 있는 폴더를 펼친 채로 시작
  const featured = recommendedSlugs[0] ?? sortedSlugs[0];
  const initialOpen = featured ? ancestorsOf(featured) : [];

  const latest = stats.latestSlug
    ? { path: stats.latestSlug, date: posts[stats.latestSlug].front.date }
    : undefined;

  return (
    <div className="flex flex-col flex-1 items-center">
      <BreadCrumbUpdater path={"/"} />

      {/* Hero */}
      <section className="relative isolate w-full overflow-hidden bg-background-dark text-on-dark px-5 sm:px-10 lg:px-14 py-16 sm:py-20 lg:py-[88px]">
        <HeroBackground />
        <div className="relative z-10 mx-auto max-w-[1088px] grid gap-12 lg:grid-cols-[1fr_480px] lg:gap-[72px] items-center">
          <div>
            <h1 className="text-[44px] sm:text-[56px] font-bold leading-[1.1] tracking-[-0.025em]">
              Kaidyn Wiki
            </h1>
            <p className="mt-5 sm:mt-[22px] max-w-[22em] font-serif text-xl sm:text-[22px] leading-[1.55]">
              공부하며 쓴 메모{" "}
              <em className="not-italic tabular-nums text-on-dark-accent">{stats.total}</em>개 중{" "}
              <em className="not-italic tabular-nums text-on-dark-accent">{stats.published}</em>
              편을 다듬어 글로 공개합니다.
            </p>
            <p className="mt-3.5 max-w-[34em] text-[15px] text-on-dark-muted">
              프론트엔드 개발자 ka1dyn의 위키입니다. Obsidian에 쓴 메모가 그대로 이 사이트에 배포됩니다.
            </p>
            <div className="mt-9 flex flex-wrap gap-2.5">
              <Link
                href="/blog/published"
                className="inline-flex items-center gap-2 h-11 px-[18px] rounded-lg bg-on-dark text-background-dark text-[15px] font-semibold transition-colors hover:bg-white"
              >
                글 읽기 <ArrowRight className="size-4" aria-hidden />
              </Link>
              <OpenNotesButton className="inline-flex items-center h-11 px-[18px] rounded-lg border border-on-dark/22 text-[15px] font-semibold transition-colors hover:bg-on-dark/6">
                메모 둘러보기
              </OpenNotesButton>
            </div>
            <p className="mt-7 flex flex-wrap gap-x-3.5 text-[13px] text-on-dark-subtle">
              {latest && <span>최근 업데이트 {dateFormat(new Date(latest.date))}</span>}
              <span aria-hidden>·</span>
              <Link href="/blog/published" className="hover:text-on-dark-muted">
                시리즈 {seriesCount}개
              </Link>
            </p>
          </div>

          <HeroVault
            tree={tree}
            total={stats.total}
            published={stats.published}
            initialOpen={initialOpen}
            latest={latest}
          />
        </div>
      </section>

      <div className="w-full max-w-[1088px] px-5 sm:px-10 lg:px-14">
        {/* 추천 글 */}
        {recommendedSlugs.length > 0 && (
          <section aria-labelledby="recommended-heading" className="pt-16 sm:pt-[72px]">
            <div className="flex items-baseline justify-between gap-4 mb-[22px]">
              <h2 id="recommended-heading" className="text-[26px] font-bold">
                추천 글
              </h2>
              <Link
                href={`/blog/published?category=${encodeURIComponent("추천")}`}
                className="inline-flex items-center gap-1.5 text-sm text-primary-text hover:underline underline-offset-4"
              >
                추천 글 {recommendedSlugs.length}편 모두 보기 <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </div>
            <ul className="grid gap-5 md:grid-cols-2">
              {recommendedSlugs.slice(0, 4).map((slug) => {
                const { front, content } = published[slug];
                return (
                  <li key={slug}>
                    <PostCard
                      slug={slug}
                      title={front.title}
                      description={front.description}
                      category={front.category}
                      date={front.date}
                      minutes={readMinutes(content)}
                      recommended={front.recommended}
                      folders={folderSegments(slug)}
                    />
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* 최신 글 */}
        {recentSlugs.length > 0 && (
          <section aria-labelledby="recent-heading" className="pt-14">
            <h2 id="recent-heading" className="text-[26px] font-bold mb-[22px]">
              최신 글
            </h2>
            <ul className="border-t border-border-strong">
              {recentSlugs.map((slug) => {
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
          </section>
        )}
      </div>
    </div>
  );
}
