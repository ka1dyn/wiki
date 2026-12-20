"use client";

import Link from "next/link";
import React from "react";
import { useNavTriggerStore } from "@/stores";

/**
 * 글 상단 경로. 각 폴더를 누르면 메모 트리가 열리고 그 폴더까지 펼쳐진다.
 * 일상 글은 폴더가 없으므로 일상 목록으로 연결한다.
 */
export default function PostBreadcrumb({
  folders,
  isDaily,
}: {
  folders: string[];
  isDaily: boolean;
}) {
  const revealFolder = useNavTriggerStore((s) => s.revealFolder);
  const navOpen = useNavTriggerStore((s) => s.navOpen);

  const itemClass =
    "rounded-sm transition-colors hover:text-foreground hover:underline underline-offset-[3px]";

  return (
    <nav aria-label="경로" className="text-[13.5px] text-muted-foreground">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {isDaily ? (
          <li>
            <Link href="/blog/daily" className={itemClass}>
              일상
            </Link>
          </li>
        ) : (
          <>
            <li>
              <button type="button" onClick={() => navOpen()} className={itemClass}>
                메모
              </button>
            </li>
            {folders.map((name, i) => {
              const path = "/" + folders.slice(0, i + 1).join("/");
              return (
                <React.Fragment key={path}>
                  <li aria-hidden className="opacity-45">
                    /
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => revealFolder(path)}
                      className={itemClass}
                    >
                      {name}
                    </button>
                  </li>
                </React.Fragment>
              );
            })}
          </>
        )}
      </ol>
    </nav>
  );
}
