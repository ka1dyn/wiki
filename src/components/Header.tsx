"use client";

import { useNavTriggerStore } from "@/stores";

import Link from "next/link";
import { Menu } from "lucide-react";
import { useShallow } from "zustand/shallow";
import { useLayoutEffect, useRef } from "react";
import HeaderNavItem from "./HeaderNavItem";

/** 홈 히어로·본문 영역과 같은 규칙: 최대 폭 1088px, 좌우 여백 20 / 40(sm) / 56(lg) */
const CONTENT_MAX = 1088;
const contentPad = (w: number) => (w >= 1024 ? 56 : w >= 640 ? 40 : 20);
const MIN_GAP = 32; // 사이트 이름과 메뉴 사이 최소 간격
const NAV_ITEM_PAD = 10; // HeaderNavItem의 px-2.5 → 글자 시작점을 맞추기 위해 뺀다

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export default function Header({ noteCount }: { noteCount: number }) {
  const { open, navOpen, navClose } = useNavTriggerStore(
    useShallow((state) => ({
      open: state.open,
      navOpen: state.navOpen,
      navClose: state.navClose,
    })),
  );

  const headerRef = useRef<HTMLElement>(null);
  const brandRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);

  // 메뉴 글자 시작점을 히어로 콘텐츠 시작점에 맞춘다.
  // 자리가 모자라면(사이트 이름과 겹치면) 최소 간격만 두고 붙인다.
  useLayoutEffect(() => {
    const header = headerRef.current;
    const brand = brandRef.current;
    const nav = navRef.current;
    if (!header || !brand || !nav) return;

    const align = () => {
      const w = header.clientWidth;
      const contentLeft = Math.max(contentPad(w), (w - CONTENT_MAX) / 2);
      const brandEnd = brand.offsetLeft + brand.offsetWidth;
      nav.style.marginLeft = `${Math.max(MIN_GAP, contentLeft - NAV_ITEM_PAD - brandEnd)}px`;
    };
    align();
    // 헤더 폭(메모 사이드바 개폐 포함)이나 왼쪽 묶음 폭(폰트 로드)이 바뀌면 다시 맞춘다
    const ro = new ResizeObserver(align);
    ro.observe(header);
    ro.observe(brand);
    return () => ro.disconnect();
  }, []);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 h-16 w-full flex items-center bg-card border-b border-border px-4 sm:px-7"
    >
      {/* 메모 버튼 + 사이트 이름 (한 묶음) */}
      <div ref={brandRef} className="flex items-center gap-3 min-w-0">
        <button
          id="notes-trigger"
          type="button"
          aria-expanded={open}
          aria-controls="note-drawer"
          onClick={() => (open ? navClose() : navOpen())}
          className="shrink-0 inline-flex items-center gap-2 h-9 pl-2.5 pr-3 rounded-lg border border-border-strong bg-card text-sm font-medium text-foreground transition-colors hover:bg-background"
        >
          <Menu className="size-4" aria-hidden />
          메모
        </button>

        <Link
          href="/"
          className="font-serif text-lg sm:text-[19px] font-bold tracking-[-0.01em] truncate"
        >
          Kaidyn Wiki
        </Link>
      </div>

      {/* 페이지 이동: 글자 시작점이 히어로 콘텐츠 시작점과 맞는다 */}
      <nav
        ref={navRef}
        aria-label="주요 메뉴"
        style={{ marginLeft: MIN_GAP }}
        className="hidden sm:flex items-center gap-3"
      >
        <HeaderNavItem path="/">홈</HeaderNavItem>
        <HeaderNavItem path="/blog/published">글</HeaderNavItem>
        <HeaderNavItem path="/blog/daily">일상</HeaderNavItem>
      </nav>

      {/* 외부 링크는 오른쪽 끝 */}
      <Link
        href="https://github.com/ka1dyn"
        target="_blank"
        rel="noopener noreferrer"
        className="ml-auto shrink-0 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <span className="sr-only sm:not-sr-only">GitHub</span>
      </Link>
    </header>
  );
}
