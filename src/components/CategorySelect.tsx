"use client";

import { Check, ChevronDown, ListFilter } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const OPTIONS = ["전체", "추천", "기능구현", "문제해결", "성능개선", "일반"];

/** 카테고리 필터. 버튼 전체가 트리거가 되어 아래로 목록이 열린다. 상태는 URL에 남는다. */
export default function CategorySelect({
  series,
  category,
}: {
  series: string;
  category: string;
}) {
  const router = useRouter();
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(() => Math.max(0, OPTIONS.indexOf(category)));

  const openList = () => {
    setActive(Math.max(0, OPTIONS.indexOf(category)));
    setOpen(true);
  };

  const close = (focusButton = true) => {
    setOpen(false);
    if (focusButton) buttonRef.current?.focus();
  };

  const choose = (value: string) => {
    close();
    if (value === category) return;
    const params = new URLSearchParams();
    if (series !== "전체") params.set("series", series);
    if (value !== "전체") params.set("category", value);
    const qs = params.toString();
    router.push(`/blog/published${qs ? `?${qs}` : ""}`, { scroll: false });
  };

  // 열리면 목록으로 포커스, 바깥을 누르면 닫힘
  useEffect(() => {
    if (!open) return;
    listRef.current?.focus();
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const onListKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") setActive((i) => Math.min(OPTIONS.length - 1, i + 1));
    else if (e.key === "ArrowUp") setActive((i) => Math.max(0, i - 1));
    else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(OPTIONS.length - 1);
    else if (e.key === "Enter" || e.key === " ") choose(OPTIONS[active]);
    else if (e.key === "Escape" || e.key === "Tab") {
      close(e.key === "Escape");
      if (e.key === "Tab") return;
    } else return;
    e.preventDefault();
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        onClick={() => (open ? close() : openList())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            openList();
          }
        }}
        className={cn(
          "inline-flex w-full sm:w-auto items-center gap-2 h-9 pl-3 pr-2.5 rounded-lg border bg-card text-sm transition-colors",
          open ? "border-primary-text" : "border-border-strong hover:border-primary/60",
        )}
      >
        <ListFilter className="size-4 text-muted-foreground" aria-hidden />
        <span className="text-muted-foreground">카테고리</span>
        <span className="font-medium text-foreground">{category}</span>
        <ChevronDown
          className={cn(
            "ml-auto sm:ml-1 size-4 text-muted-foreground transition-transform duration-300 ease-expo",
            open && "rotate-180",
          )}
          aria-hidden
        />
      </button>

      <ul
        ref={listRef}
        id={`${id}-list`}
        role="listbox"
        aria-label="카테고리"
        tabIndex={-1}
        hidden={!open}
        aria-activedescendant={open ? `${id}-opt-${active}` : undefined}
        onKeyDown={onListKey}
        className="absolute right-0 z-20 mt-1.5 w-full sm:w-44 rounded-lg border border-border-strong bg-card p-1 shadow-[0_8px_24px_rgba(60,45,25,0.12)] outline-none"
      >
        {OPTIONS.map((o, i) => {
          const selected = o === category;
          return (
            <li
              key={o}
              id={`${id}-opt-${i}`}
              role="option"
              aria-selected={selected}
              onPointerEnter={() => setActive(i)}
              onClick={() => choose(o)}
              className={cn(
                "flex items-center justify-between gap-2 rounded-md px-2.5 py-2 text-sm cursor-pointer",
                i === active && "bg-primary/10",
                selected ? "font-semibold text-foreground" : "text-muted-foreground",
              )}
            >
              {o}
              {selected && <Check className="size-3.5 text-primary-text" aria-hidden />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
