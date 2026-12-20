"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { cn, smoothScrollToHeading, textToId } from "@/lib/utils";

interface TocItem {
  orderTxt: string;
  depth: number;
  text: string;
}

/** 10줄 이하면 모두 보이고, 넘으면 8줄만 보인 뒤 펼친다 */
const SHOW_ALL_UNDER = 10;
const COLLAPSED_ROWS = 8;

/**
 * 본문 목차. 1열, 마크다운 #·## 두 단계까지만 (###은 사이드 목차에서만).
 * 항목은 실제 앵커 링크라 키보드로 이동할 수 있다.
 */
export default function PageToc({ items }: { items: TocItem[] }) {
  const rows = items.filter((i) => i.depth <= 2);
  const [expanded, setExpanded] = useState(false);
  const clamp = rows.length > SHOW_ALL_UNDER;
  const hiddenCount = rows.length - COLLAPSED_ROWS;

  if (rows.length === 0) return null;

  // 최상위(#) 항목에만 번호
  const numbers = rows.reduce<number[]>((acc, item, i) => {
    const prev = i > 0 ? acc[i - 1] : 0;
    acc.push(item.depth === 1 ? prev + 1 : prev);
    return acc;
  }, []);

  return (
    <nav aria-labelledby="page-toc-title" className="mt-8 pt-6 border-t border-border">
      <h2
        id="page-toc-title"
        className="mb-2.5 font-sans text-[13px] font-semibold tracking-normal text-muted-foreground"
      >
        목차
      </h2>
      <ol
        className={cn(
          "text-[14.5px]",
          clamp &&
            !expanded &&
            "max-h-[calc(8*31px)] overflow-hidden [mask-image:linear-gradient(#000_70%,transparent)]",
        )}
      >
        {rows.map((item, idx) => {
          const id = textToId(item.text);
          const hidden = clamp && !expanded && idx >= COLLAPSED_ROWS;

          return (
            <li
              key={`${item.orderTxt}-${idx}`}
              className={cn("flex gap-2.5 py-1", hidden && "invisible")}
            >
              {item.depth === 1 ? (
                <span className="min-w-[18px] text-muted-foreground tabular-nums">{numbers[idx]}</span>
              ) : (
                <span className="min-w-[18px]" aria-hidden />
              )}
              <a
                href={`#${id}`}
                tabIndex={hidden ? -1 : undefined}
                onClick={(e) => {
                  const el = document.getElementById(id);
                  if (!el) return;
                  e.preventDefault();
                  history.replaceState(null, "", `#${id}`);
                  smoothScrollToHeading(el);
                }}
                className={cn(
                  "transition-colors hover:text-primary-text hover:underline underline-offset-[3px]",
                  item.depth === 2 && "pl-2.5 text-[14px] text-muted-foreground",
                )}
              >
                {item.text}
              </a>
            </li>
          );
        })}
      </ol>
      {clamp && (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((v) => !v)}
          className="mt-2 inline-flex items-center gap-1.5 py-1.5 text-[13.5px] font-semibold text-primary-text hover:underline underline-offset-[3px]"
        >
          {expanded ? "목차 접기" : `목차 전체 보기 · ${rows.length}개`}
          <ChevronDown
            className={cn(
              "size-4 transition-transform duration-300 ease-expo",
              expanded && "rotate-180",
            )}
            aria-hidden
          />
        </button>
      )}
      {clamp && !expanded && <span className="sr-only">{hiddenCount}개 항목이 접혀 있습니다.</span>}
    </nav>
  );
}
