"use client";

import { useNavTriggerStore } from "@/stores";

import Link from "next/link";
import { Menu } from "lucide-react";
import { useShallow } from "zustand/shallow";
import HeaderNavItem from "./HeaderNavItem";

export default function Header({ noteCount }: { noteCount: number }) {
  const { open, navOpen, navClose } = useNavTriggerStore(
    useShallow((state) => ({
      open: state.open,
      navOpen: state.navOpen,
      navClose: state.navClose,
    })),
  );

  return (
    <header className="sticky top-0 z-40 h-16 w-full flex items-center justify-between gap-4 bg-card border-b border-border px-4 sm:px-7">
      {/* 왼쪽: 메모 버튼 + 사이트 이름 (한 묶음) */}
      <div className="flex items-center gap-3 min-w-0">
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
          <span className="text-xs text-muted-foreground tabular-nums">
            {noteCount}
          </span>
        </button>

        <Link
          href="/"
          className="font-serif text-lg sm:text-[19px] font-bold tracking-[-0.01em] truncate"
        >
          Kaidyn Wiki
        </Link>
      </div>

      {/* 오른쪽: 페이지 이동 + 외부 링크 */}
      <div className="flex items-center gap-5 sm:gap-7">
        <nav
          aria-label="주요 메뉴"
          className="hidden sm:flex items-center gap-1"
        >
          <HeaderNavItem path="/">홈</HeaderNavItem>
          <HeaderNavItem path="/blog/published">글</HeaderNavItem>
          <HeaderNavItem path="/blog/daily">일상</HeaderNavItem>
        </nav>

        <Link
          href="https://github.com/ka1dyn"
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <span className="sr-only sm:not-sr-only">GitHub</span>
        </Link>
      </div>
    </header>
  );
}
