"use client";

import { ChevronDown, ListFilter } from "lucide-react";
import { useRouter } from "next/navigation";

const OPTIONS = ["전체", "추천", "기능구현", "문제해결", "성능개선", "일반"];

/** 카테고리 필터. 모바일에서도 보이도록 네이티브 select를 쓴다. 상태는 URL에 남는다. */
export default function CategorySelect({
  series,
  category,
}: {
  series: string;
  category: string;
}) {
  const router = useRouter();

  return (
    <label className="relative inline-flex items-center gap-2 h-9 pl-3 pr-8 rounded-lg border border-border-strong bg-card text-sm text-foreground focus-within:outline-2 focus-within:outline-primary-text focus-within:outline-offset-2">
      <ListFilter className="size-4 text-muted-foreground" aria-hidden />
      <span className="text-muted-foreground">카테고리</span>
      <select
        value={category}
        onChange={(e) => {
          const params = new URLSearchParams();
          if (series !== "전체") params.set("series", series);
          if (e.target.value !== "전체") params.set("category", e.target.value);
          const qs = params.toString();
          router.push(`/blog/published${qs ? `?${qs}` : ""}`, { scroll: false });
        }}
        className="appearance-none bg-transparent font-medium outline-none cursor-pointer"
      >
        {OPTIONS.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2.5 size-4 text-muted-foreground"
        aria-hidden
      />
    </label>
  );
}
