"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import SideTocItem from "./SideTocItem";
import { cn, getHeadingScrollTop, textToId } from "@/lib/utils";

interface SideToc {
  tocData: {
    orderTxt: string;
    depth: number;
    text: string;
  }[];
}

export default function SideToc({ tocData }: SideToc) {
  const [scrollIdx, setScrollIdx] = useState<number>(0);
  const [fits, setFits] = useState<boolean>(true);
  const rootRef = useRef<HTMLElement>(null);
  const prevScrollIdx = useRef<number>(0);
  const filteredTocData = useMemo(() => {
    return tocData.filter((el) => el.depth !== 3);
  }, [tocData]);

  useEffect(() => {
    // 감지=scroll(빠른 스크롤에 강함), 재측정=ResizeObserver(데모 iframe 리사이즈 등
    // 레이아웃 변화 시 헤딩 위치를 다시 잰다). breakPoint[0]=0은 "맨 위" 센티넬.
    let breakPoint: number[] = [0];

    const computeBreakpoints = () => {
      const bp: number[] = [0];
      filteredTocData.forEach((toc) => {
        const el = document.getElementById(textToId(toc.text));
        if (!el) {
          bp.push(bp.at(-1) ?? 0);
          return;
        }
        // 클릭 착지(SideTocItem)와 동일한 공식·반올림을 공유 → 오차 없이 일치
        bp.push(getHeadingScrollTop(el));
      });
      breakPoint = bp;
      updateActive(); // 재측정 직후 현재 위치로 즉시 갱신
    };

    const getScrollIdx = (scroll: number) => {
      // breakPoint는 정수(반올림)이므로 현재 스크롤도 정수로 맞춰 비교(subpixel 제거)
      const y = Math.round(scroll);
      let ret = 0;
      breakPoint.forEach((point, idx) => {
        if (y >= point) ret = idx;
      });
      return ret;
    };

    const updateActive = () => {
      const idx = getScrollIdx(window.scrollY);
      if (idx !== prevScrollIdx.current) {
        prevScrollIdx.current = idx;
        setScrollIdx(idx);
      }
    };

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        updateActive();
        ticking = false;
      });
    };

    computeBreakpoints();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", computeBreakpoints);
    // 본문 높이가 바뀌면(데모 iframe 자동높이 등) 헤딩 위치 재측정
    const ro = new ResizeObserver(() => computeBreakpoints());
    ro.observe(document.body);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", computeBreakpoints);
      ro.disconnect();
    };
  }, [filteredTocData]);

  // TOC가 실제로 뷰포트 안에 들어가는지 측정 → 넘치면 숨긴다(확대/리사이즈 대응).
  // 브레이크포인트 추측 대신 실제 오른쪽 끝을 재므로 제목 길이·폭 변화에 자동 대응.
  useEffect(() => {
    const measureFit = () => {
      const el = rootRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const MARGIN = 8; // 여유
      setFits(rect.right <= window.innerWidth - MARGIN);
    };
    measureFit();
    window.addEventListener("resize", measureFit);
    // 본문 높이/레이아웃 변화 시에도 재측정.
    // 메모 사이드바(2xl에서는 본문을 밀어냄)가 열리고 닫히면 창 크기와 body 크기는 그대로고
    // 본문 영역(main) 폭만 바뀐다. main도 관찰해야 닫은 뒤 다시 나타난다.
    const ro = new ResizeObserver(measureFit);
    ro.observe(document.body);
    const main = rootRef.current?.closest("main");
    if (main) ro.observe(main);
    // 웹폰트가 늦게 로드되면 본문 폭(90ch)이 바뀐다
    document.fonts?.ready.then(measureFit);
    return () => {
      window.removeEventListener("resize", measureFit);
      ro.disconnect();
    };
  }, []);

  // 현재 위치 표시: 활성 항목으로 미끄러지는 막대 (M1). 리렌더 없이 DOM 스타일만 갱신한다.
  const listRef = useRef<HTMLOListElement>(null);
  const markerRef = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const marker = markerRef.current;
    if (!marker) return;
    // children[0]은 막대 자신이므로 항목은 scrollIdx번째
    const item = listRef.current?.children[scrollIdx] as HTMLElement | undefined;
    if (scrollIdx === 0 || !item) {
      marker.style.opacity = "0";
      return;
    }
    marker.style.opacity = "1";
    marker.style.transform = `translateY(${item.offsetTop}px)`;
    marker.style.height = `${item.offsetHeight}px`;
  }, [scrollIdx, filteredTocData]);

  return (
    <nav
      ref={rootRef}
      aria-label="이 글의 목차"
      className={cn(
        "sticky top-40 left-0 text-sm text-muted-foreground font-sans",
        "transition-opacity duration-300 ease-out opacity-100",
        scrollIdx === 0 && "opacity-0 pointer-events-none",
        !fits && "opacity-0 pointer-events-none invisible",
      )}
    >
      <ol ref={listRef} className="relative flex flex-col gap-1.5 pl-3 border-l-2 border-accent/40">
        <span
          ref={markerRef}
          aria-hidden
          className="absolute -left-0.5 top-0 h-0 w-0.5 rounded-full bg-primary opacity-0 transition-[transform,height,opacity] duration-300 ease-expo"
        />
        {filteredTocData.map((toc, idx) => (
          <SideTocItem
            depth={toc.depth}
            text={toc.text}
            key={`${toc.orderTxt}-${idx}`}
            highlight={scrollIdx - 1 === idx}
          />
        ))}
      </ol>
    </nav>
  );
}
