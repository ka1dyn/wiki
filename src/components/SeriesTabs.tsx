"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { SeriesNav } from "@/lib/posts";
import { cn, seriesAnchor, smoothScrollToHeading } from "@/lib/utils";

/**
 * 글 끝 시리즈 박스. 시리즈가 여러 개면 탭으로 전환하고,
 * 목록과 이전/다음 글은 선택한 시리즈 기준으로 함께 바뀐다.
 */
export default function SeriesTabs({ series }: { series: SeriesNav[] }) {
  const id = useId();
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const markerRef = useRef<HTMLSpanElement>(null);
  const multi = series.length > 1;
  const current = series[active];

  // 메타 줄 링크(#series-<이름>): 해당 탭을 고르고 목차와 같은 방식으로 스크롤한다.
  // (기본 앵커 이동은 위쪽 이미지가 늦게 로드되면 목표에 못 미친다)
  useEffect(() => {
    const indexOfHash = (hash: string) =>
      series.findIndex(
        (s) => seriesAnchor(s.name) === hash || `series-${s.name}` === hash,
      );

    // 공유된 링크(#series-<이름>)로 들어온 경우: 하이드레이션 후 첫 프레임에 탭을 맞춘다
    const raf = requestAnimationFrame(() => {
      const initial = indexOfHash(
        decodeURIComponent(window.location.hash.slice(1)),
      );
      if (initial >= 0) setActive(initial);
    });

    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.('a[href^="#series-"]');
      if (!a) return;
      const hash = a.getAttribute("href")!.slice(1);
      const i = indexOfHash(hash);
      const target = document.getElementById(hash);
      if (i < 0 || !target) return;
      e.preventDefault();
      setActive(i);
      history.replaceState(null, "", `#${hash}`);
      smoothScrollToHeading(target);
    };
    document.addEventListener("click", onClick);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("click", onClick);
    };
  }, [series]);

  // 선택 표시 막대가 활성 탭으로 미끄러진다 (리렌더 없이 스타일만 갱신)
  useLayoutEffect(() => {
    const tab = tabRefs.current[active];
    const marker = markerRef.current;
    if (!tab || !marker) return;
    marker.style.transform = `translateX(${tab.offsetLeft}px)`;
    marker.style.width = `${tab.offsetWidth}px`;
  }, [active]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const last = series.length - 1;
    const next =
      e.key === "ArrowRight"
        ? active === last
          ? 0
          : active + 1
        : e.key === "ArrowLeft"
          ? active === 0
            ? last
            : active - 1
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? last
              : null;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  const listLink = (
    <Link
      href={`/blog/published?series=${encodeURIComponent(current.name)}`}
      className="shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 text-sm text-primary-text hover:underline underline-offset-4"
    >
      <span className="sr-only">{current.name} 시리즈 </span>목록 보기
      <ArrowRight className="size-3.5" aria-hidden />
    </Link>
  );

  return (
    <nav aria-label="시리즈" className="flex flex-col gap-3.5">
      <div className="rounded-[10px] border border-border bg-card px-6 sm:px-7 pt-5 pb-6">
        {multi ? (
          <div className="-mx-1 mb-3 flex items-center justify-between gap-3 border-b border-border">
            <div
              role="tablist"
              aria-label="이 글이 속한 시리즈"
              onKeyDown={onKeyDown}
              className="relative flex min-w-0 gap-1 overflow-x-auto scrollbar-hide"
            >
              {series.map((s, i) => (
                <button
                  key={s.name}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  id={seriesAnchor(s.name)}
                  type="button"
                  role="tab"
                  aria-selected={i === active}
                  aria-controls={`${id}-panel`}
                  tabIndex={i === active ? 0 : -1}
                  onClick={() => setActive(i)}
                  className={cn(
                    "scroll-mt-28 shrink-0 inline-flex items-center gap-1.5 whitespace-nowrap px-2 sm:px-2.5 pt-1 pb-2.5 font-serif text-base sm:text-lg font-bold transition-colors",
                    i === active
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {s.name}
                  <span className="font-sans text-[13px] font-normal leading-none text-muted-foreground tabular-nums">
                    {s.items.length}편
                  </span>
                </button>
              ))}
              <span
                ref={markerRef}
                aria-hidden
                className="absolute bottom-0 left-0 h-0.5 rounded-full bg-primary transition-[transform,width] duration-300 ease-expo"
              />
            </div>
            <span className="pr-1 pb-1.5">{listLink}</span>
          </div>
        ) : (
          <div
            id={seriesAnchor(current.name)}
            className="scroll-mt-28 mb-3 flex items-center justify-between gap-4"
          >
            <h2 className="inline-flex items-center gap-1.5 text-lg font-bold">
              {current.name} 시리즈
              <span className="font-sans text-[13px] font-normal leading-none text-muted-foreground tabular-nums">
                {current.items.length}편
              </span>
            </h2>
            {listLink}
          </div>
        )}

        <div
          key={current.name}
          id={`${id}-panel`}
          role={multi ? "tabpanel" : undefined}
          aria-labelledby={multi ? seriesAnchor(current.name) : undefined}
          className="animate-in fade-in duration-300"
        >
          <ol>
            {current.items.map((item, i) => {
              const isCurrent = i === current.index;
              return (
                <li
                  key={item.slug}
                  className="flex items-baseline gap-3.5 border-t border-border py-2 text-[15px] first:border-t-0"
                >
                  <span className="min-w-3.5 text-muted-foreground tabular-nums">
                    {i + 1}
                  </span>
                  {isCurrent ? (
                    <span aria-current="page" className="flex-1 font-semibold">
                      {item.title}
                    </span>
                  ) : (
                    <Link
                      href={`/blog${item.slug}`}
                      className="flex-1 hover:text-primary-text"
                    >
                      {item.title}
                    </Link>
                  )}
                  {isCurrent && (
                    <span className="text-[12.5px] text-primary-text whitespace-nowrap">
                      지금 읽는 글
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {(current.prev || current.next) && (
        <div
          key={`${current.name}-pager`}
          className="grid gap-3.5 sm:grid-cols-2 animate-in fade-in duration-300"
        >
          {current.prev ? (
            <PagerLink item={current.prev} dir="prev" />
          ) : (
            <span className="hidden sm:block" />
          )}
          {current.next && <PagerLink item={current.next} dir="next" />}
        </div>
      )}
    </nav>
  );
}

function PagerLink({
  item,
  dir,
}: {
  item: { slug: string; title: string };
  dir: "prev" | "next";
}) {
  return (
    <Link
      href={`/blog${item.slug}`}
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
        {dir === "prev" ? "이전 글" : "다음 글"}
        {dir === "next" && <ArrowRight className="size-3.5" aria-hidden />}
      </span>
      <span className="mt-0.5 block font-serif text-base font-bold group-hover:text-primary-text">
        {item.title}
      </span>
    </Link>
  );
}
