import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import OpenNotesButton from "@/components/OpenNotesButton";
import PostRow from "@/components/PostRow";
import { getPublishedPosts, getVaultStats, readMinutes } from "@/lib/posts";

export const metadata: Metadata = {
  title: "페이지를 찾을 수 없습니다",
  robots: { index: false },
};

// 루트 not-found는 (with-header) 레이아웃 밖에서 그려지므로 헤더를 직접 둔다
export default function NotFound() {
  const { total } = getVaultStats();
  const { published, sortedSlugs } = getPublishedPosts();
  const recent = sortedSlugs.slice(0, 3);

  return (
    <>
      <Header noteCount={total} />
      <div className="flex justify-center">
        <div className="w-full max-w-3xl mt-16 sm:mt-24 px-5 sm:px-8">
          <p className="font-sans text-sm font-medium text-muted-foreground tabular-nums">
            404
          </p>
          <h1 className="mt-3 text-3xl sm:text-4xl font-bold leading-snug tracking-[-0.02em] text-balance">
            이 주소에는 메모가 없습니다
          </h1>
          <p className="mt-4 text-muted-foreground text-pretty">
            옮겨졌거나 이름이 바뀐 메모일 수 있어요. 메모 {total}개 전체를
            폴더 트리에서 찾아보거나, 최근 글에서 이어 읽어 보세요.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <OpenNotesButton className="inline-flex items-center h-11 px-[18px] rounded-lg bg-foreground text-card text-[15px] font-semibold transition-colors hover:bg-foreground/90 hover:cursor-pointer">
              메모 트리 열기
            </OpenNotesButton>
            <Link
              href="/"
              className="inline-flex items-center h-11 px-[18px] rounded-lg border border-border-strong text-[15px] font-semibold transition-colors hover:bg-card"
            >
              홈으로
            </Link>
          </div>

          {recent.length > 0 && (
            <section aria-labelledby="nf-recent" className="mt-16">
              <h2
                id="nf-recent"
                className="pb-3 text-lg font-bold border-b border-border"
              >
                최근 글
              </h2>
              <ul>
                {recent.map((slug) => {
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
    </>
  );
}
