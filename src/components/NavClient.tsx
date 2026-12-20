"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronsDownUp, ChevronsUpDown, X } from "lucide-react";
import { useShallow } from "zustand/shallow";
import { ancestorsOf, cn, scrollBehavior } from "@/lib/utils";
import { useNavTriggerStore } from "@/stores";
import { useMediaQuery } from "@/lib/hooks";
import { BreakPointQuery } from "@/enums";
import NoteTree, { useTreeState } from "./NoteTree";

interface NavClientProps {
  tree: VaultNode[];
  total: number;
  published: number;
}

const slugFromPath = (pathname: string) => {
  const decoded = decodeURIComponent(pathname);
  return decoded.startsWith("/blog/") ? decoded.slice("/blog".length) : "";
};

export default function NavClient({ tree, total, published }: NavClientProps) {
  const pathname = usePathname();
  const currentSlug = slugFromPath(pathname);

  const {
    isPublish,
    open,
    navClose,
    changePublish,
    expand,
    collapse,
    reveal,
  } = useNavTriggerStore(
    useShallow((state) => ({
      isPublish: state.isPublish,
      open: state.open,
      navClose: state.navClose,
      changePublish: state.changePublish,
      expand: state.expand,
      collapse: state.collapse,
      reveal: state.reveal,
    })),
  );

  const xl2 = useMediaQuery(BreakPointQuery.XL2, () => navClose());

  const treeState = useTreeState(tree, ancestorsOf(currentSlug));
  const { openPaths, expandAll, collapseAll } = treeState;

  // 현재 글이 있는 폴더는 항상 펼친다
  useEffect(() => {
    if (currentSlug) openPaths(ancestorsOf(currentSlug));
  }, [currentSlug, openPaths]);

  // 펼치기·접기 (스토어 트리거)
  const lastExpand = useRef(expand);
  const lastCollapse = useRef(collapse);
  useEffect(() => {
    if (expand !== lastExpand.current) {
      lastExpand.current = expand;
      expandAll();
    }
  }, [expand, expandAll]);
  useEffect(() => {
    if (collapse !== lastCollapse.current) {
      lastCollapse.current = collapse;
      collapseAll();
    }
  }, [collapse, collapseAll]);

  // 브레드크럼에서 폴더 열기 요청
  const treeRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!reveal) return;
    openPaths(ancestorsOf(reveal.path, true));
    const id = window.setTimeout(() => {
      const el = treeRef.current?.querySelector<HTMLElement>(
        `[data-folder-path="${CSS.escape(reveal.path)}"]`,
      );
      el?.scrollIntoView({ block: "nearest", behavior: scrollBehavior() });
      el?.focus({ preventScroll: true });
    }, 360);
    return () => window.clearTimeout(id);
  }, [reveal, openPaths]);

  // 전체 ↔ 출판
  const setPublishedView = (next: boolean) => {
    if (next === isPublish) return;
    changePublish(next);
    if (next) treeState.enterPublishedView();
    else treeState.leavePublishedView();
  };

  // 열 때 드로어로 포커스, 닫을 때 메모 버튼으로 되돌린다. Esc로 닫기.
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) {
      if (panelRef.current?.contains(document.activeElement)) {
        document.getElementById("notes-trigger")?.focus();
      }
      return;
    }
    const focusTimer = window.setTimeout(() => {
      if (!reveal) panelRef.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    }, 50);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") navClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKey);
    };
    // reveal은 포커스 대상만 바꾸므로 의존성에서 제외
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, navClose]);

  const linkClick = () => {
    if (!xl2) navClose();
  };

  return (
    <aside
      id="note-drawer"
      aria-label="메모"
      inert={!open}
      className={cn(
        "fixed 2xl:sticky top-0 left-0 z-80 h-dvh shrink-0 overflow-hidden",
        "w-80 transition-[width] duration-300 ease-expo",
        open ? "2xl:w-80" : "pointer-events-none 2xl:w-0",
      )}
    >
      <div
        ref={panelRef}
        className={cn(
          "h-full w-80 flex flex-col bg-card border-r border-border",
          "transition-transform ease-expo",
          open ? "translate-x-0 duration-300" : "-translate-x-full duration-200",
        )}
      >
        <div className="px-4 pt-5 pb-3 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="pl-1 text-lg font-bold">메모</h2>
            <div className="flex items-center gap-0.5 text-muted-foreground">
              <IconButton label="모두 펼치기" onClick={() => expandAll()}>
                <ChevronsUpDown className="size-4" aria-hidden />
              </IconButton>
              <IconButton label="모두 접기" onClick={() => collapseAll()}>
                <ChevronsDownUp className="size-4" aria-hidden />
              </IconButton>
              <IconButton label="메모 닫기" onClick={() => navClose()}>
                <X className="size-4" aria-hidden />
              </IconButton>
            </div>
          </div>

          {/* 모바일: 헤더 메뉴가 숨겨지므로 여기서 이동 */}
          <nav aria-label="주요 메뉴" className="sm:hidden flex gap-1 text-sm">
            {[
              ["/", "홈"],
              ["/blog/published", "글"],
              ["/blog/daily", "일상"],
            ].map(([href, label]) => (
              <Link
                key={href}
                href={href}
                onClick={linkClick}
                aria-current={pathname === href ? "page" : undefined}
                className={cn(
                  "px-3 py-1.5 rounded-md",
                  pathname === href
                    ? "bg-background font-semibold text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {label}
              </Link>
            ))}
          </nav>

          <div
            role="group"
            aria-label="트리 보기"
            className="relative grid grid-cols-2 p-[3px] rounded-lg bg-background border border-border"
          >
            <span
              aria-hidden
              className={cn(
                "absolute top-[3px] bottom-[3px] left-[3px] w-[calc(50%-3px)] rounded-md bg-card shadow-[0_1px_2px_rgba(61,53,41,0.12)]",
                "transition-transform duration-300 ease-expo",
                isPublish && "translate-x-full",
              )}
            />
            <SegButton
              pressed={!isPublish}
              onClick={() => setPublishedView(false)}
              autoFocus
            >
              전체 <span className="text-xs tabular-nums">{total}</span>
            </SegButton>
            <SegButton pressed={isPublish} onClick={() => setPublishedView(true)}>
              출판 <span className="text-xs tabular-nums">{published}</span>
            </SegButton>
          </div>
        </div>

        <div
          ref={treeRef}
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-2 pb-4"
        >
          <NoteTree
            nodes={tree}
            open={treeState.open}
            onToggle={treeState.toggle}
            publishedOnly={isPublish}
            currentSlug={currentSlug}
            onNoteClick={linkClick}
          />
        </div>

        <div className="border-t border-border px-5 py-3 flex items-center gap-2 text-xs text-muted-foreground">
          <span className="size-1.5 rounded-full bg-primary" aria-hidden />
          출판된 글
        </div>
      </div>
    </aside>
  );
}

function IconButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="size-8 grid place-items-center rounded-md transition-colors hover:bg-background hover:text-foreground"
    >
      {children}
    </button>
  );
}

function SegButton({
  pressed,
  onClick,
  autoFocus,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  autoFocus?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      data-autofocus={autoFocus ? "" : undefined}
      className={cn(
        "relative z-10 h-8 rounded-md text-sm transition-colors",
        pressed ? "font-semibold text-foreground" : "text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}
