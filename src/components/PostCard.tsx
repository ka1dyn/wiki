import { dateFormat } from "@/lib/utils";
import { Folder } from "lucide-react";
import Link from "next/link";
import Category from "./Category";

interface PostCardProps {
  slug: string;
  title: string;
  description: string;
  category: string;
  date: string;
  minutes: number;
  recommended: boolean;
  folders: string[];
}

/**
 * 추천 글 카드. 썸네일 없이 제목이 이끌고, 하단의 볼트 경로가 이 사이트의 표식이 된다.
 * 호버 때 카드(링크) 자체는 고정하고 안쪽 면만 움직인다 — 가장자리에서 깜빡이지 않게.
 */
export default function PostCard({
  slug,
  title,
  description,
  category,
  date,
  minutes,
  recommended,
  folders,
}: PostCardProps) {
  return (
    <Link href={`/blog${slug}`} className="group block h-full rounded-[10px]">
      <article className="h-full flex flex-col gap-3 rounded-[10px] border border-border bg-card px-6 pt-6 pb-5 sm:px-7 sm:pt-[26px] transition-[transform,border-color] duration-300 ease-expo group-hover:-translate-y-0.5 group-hover:border-border-strong">
        <div className="flex items-center gap-2.5">
          <Category name={category} />
          {recommended && (
            <span className="text-[12.5px] font-semibold text-primary-text">추천</span>
          )}
        </div>
        <h3 className="text-[22px] sm:text-2xl font-bold leading-snug tracking-[-0.015em] transition-colors group-hover:text-primary-text">
          {title}
        </h3>
        <p className="text-[15px] leading-relaxed text-muted-foreground line-clamp-2">
          {description}
        </p>
        <div className="mt-auto pt-3.5 border-t border-border flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[13px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 min-w-0">
            <Folder className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">{folders.join(" / ")}</span>
          </span>
          <span className="tabular-nums">
            {dateFormat(new Date(date))} · {minutes}분
          </span>
        </div>
      </article>
    </Link>
  );
}
