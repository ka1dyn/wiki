"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import NoteTree, { useTreeState } from "./NoteTree";

interface HeroVaultProps {
  tree: VaultNode[];
  total: number;
  published: number;
  initialOpen: string[];
  latest?: { path: string; date: string };
}

const shortDate = (date: string) => {
  const d = new Date(date);
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
};

const folderOf = (slug: string) =>
  slug.split("/").filter(Boolean).slice(0, -1).join(" / ");

/**
 * 히어로의 볼트 패널. 사이드바와 같은 NoteTree를 어두운 톤으로 쓴다.
 * - 폴더 접기·펼치기
 * - 전체 ↔ 출판 전환: 메모가 접혀 사라지고 출판글이 있는 폴더만 펼쳐진다 (이 페이지의 핵심 모션)
 * - 메모에 포인터·포커스를 두면 하단에 설명과 날짜·읽는 시간이 나타난다
 */
export default function HeroVault({
  tree,
  total,
  published,
  initialOpen,
  latest,
}: HeroVaultProps) {
  const state = useTreeState(tree, initialOpen);
  const [publishedOnly, setPublishedOnly] = useState(false);
  const [active, setActive] = useState<VaultNote | null>(null);

  const setView = (next: boolean) => {
    if (next === publishedOnly) return;
    setPublishedOnly(next);
    if (next) state.enterPublishedView();
    else state.leavePublishedView();
  };

  return (
    <div
      data-vault
      className="hero-vault relative w-full rounded-xl border border-on-dark/10 bg-on-dark/[0.035] text-sm"
    >
      <div className="flex items-center justify-between gap-3 px-4 sm:px-[18px] py-3 border-b border-on-dark/8 text-[13px] text-on-dark-muted">
        <span>
          <b className="font-semibold text-on-dark">vault</b> / ka1dyn-wiki
        </span>
        <div
          role="group"
          aria-label="트리 보기"
          className="relative grid grid-cols-2 p-0.5 rounded-[7px] bg-on-dark/6 border border-on-dark/10"
        >
          <span
            aria-hidden
            className={cn(
              "absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-[5px] bg-on-dark/12",
              "transition-transform duration-[350ms] ease-expo",
              publishedOnly && "translate-x-full",
            )}
          />
          <SegButton pressed={!publishedOnly} onClick={() => setView(false)}>
            전체 <span className="tabular-nums">{total}</span>
          </SegButton>
          <SegButton pressed={publishedOnly} onClick={() => setView(true)}>
            출판 <span className="tabular-nums">{published}</span>
          </SegButton>
        </div>
      </div>

      <div
        className="h-[332px] overflow-y-auto overscroll-contain p-2 [scrollbar-color:rgba(245,241,232,0.15)_transparent] [scrollbar-width:thin]"
        onPointerLeave={() => setActive(null)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node))
            setActive(null);
        }}
      >
        <NoteTree
          nodes={tree}
          open={state.open}
          onToggle={state.toggle}
          publishedOnly={publishedOnly}
          variant="dark"
          onNoteActive={setActive}
        />
      </div>

      <div
        aria-live="polite"
        className="relative h-[62px] border-t border-on-dark/8 text-[12.5px] text-on-dark-subtle"
      >
        <PreviewLayer visible={!active}>
          <span className="truncate">
            {latest ? `최근 메모: ${folderOf(latest.path)}` : "최근 메모"}
          </span>
          {latest && (
            <span className="tabular-nums">{shortDate(latest.date)}</span>
          )}
        </PreviewLayer>
        <PreviewLayer visible={!!active}>
          {active && (
            <>
              <span className="line-clamp-2 text-on-dark-muted">
                {active.description || `메모 · ${folderOf(active.slug)}`}
              </span>
              <span className="tabular-nums">
                {shortDate(active.date)} · {active.minutes}분
              </span>
            </>
          )}
        </PreviewLayer>
      </div>
    </div>
  );
}

function PreviewLayer({
  visible,
  children,
}: {
  visible: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      aria-hidden={!visible}
      className={cn(
        "absolute inset-0 px-4 sm:px-[18px] py-3 flex justify-between gap-4 [&>span:last-child]:whitespace-nowrap",
        "transition-[opacity,transform] duration-200 ease-expo",
        visible
          ? "opacity-100 translate-y-0"
          : "opacity-0 translate-y-1 pointer-events-none",
      )}
    >
      {children}
    </div>
  );
}

function SegButton({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "relative z-10 px-2.5 py-[3px] text-[12.5px] transition-colors",
        pressed
          ? "text-on-dark"
          : "text-on-dark-subtle hover:text-on-dark-muted",
      )}
    >
      {children}
    </button>
  );
}
