"use client";

import { cn, smoothScrollToHeading, textToId } from "@/lib/utils";

interface SideTocItemProps {
  depth: number;
  text: string;
  highlight: boolean;
}

export default function SideTocItem({
  depth,
  text,
  highlight,
}: SideTocItemProps) {
  const textId = textToId(text);

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const targetElement = document.getElementById(textId);
    if (!targetElement) return;

    e.preventDefault();
    history.replaceState(null, "", `#${textId}`);
    // 헤딩으로 스크롤 (데모 로드로 목표가 밀려도 안정될 때까지 재조준)
    smoothScrollToHeading(targetElement);
  };

  return (
    <li className={cn(depth === 2 && "ml-3")}>
      <a
        href={`#${textId}`}
        onClick={handleClick}
        aria-current={highlight ? "location" : undefined}
        className={cn(
          "block leading-snug transition-colors hover:text-foreground",
          highlight && "font-semibold text-foreground",
        )}
      >
        {text}
      </a>
    </li>
  );
}
