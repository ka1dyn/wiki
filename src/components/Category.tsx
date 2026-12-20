import { cn } from "@/lib/utils";

const CATEGORY_COLOR: Record<string, string> = {
  일반: "var(--cat-general)",
  기능구현: "var(--cat-feature)",
  문제해결: "var(--cat-fix)",
  성능개선: "var(--cat-perf)",
};

/** 카테고리 태그. 색은 globals.css의 --cat-* 토큰 (카드 배경 대비 5.9:1 이상) */
export default function Category({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const color = CATEGORY_COLOR[name] ?? CATEGORY_COLOR["일반"];

  return (
    <span
      className={cn(
        "inline-flex w-fit items-center rounded-md border px-2 py-[5px] text-[12.5px] font-semibold leading-none",
        className,
      )}
      style={{
        color,
        borderColor: `color-mix(in srgb, ${color} 35%, transparent)`,
        backgroundColor: `color-mix(in srgb, ${color} 6%, transparent)`,
      }}
    >
      {name}
    </span>
  );
}
