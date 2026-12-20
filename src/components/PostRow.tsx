import Link from "next/link";
import Category from "./Category";

interface PostRowProps {
  href: string;
  title: string;
  description: string;
  date: string;
  minutes: number;
  category?: string;
}

const rowDate = (date: string) => {
  const d = new Date(date);
  return `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.`;
};

/** 제목이 이끄는 글 목록 행 — 홈 최신 글, 글 목록, 일상 목록이 함께 쓴다 */
export default function PostRow({
  href,
  title,
  description,
  date,
  minutes,
  category,
}: PostRowProps) {
  return (
    <li className="border-b border-border">
      <Link
        href={href}
        className="group grid grid-cols-1 sm:grid-cols-[112px_1fr_auto] gap-x-7 gap-y-1.5 items-baseline py-5 sm:py-[22px] sm:px-1"
      >
        <time dateTime={date} className="text-[13.5px] text-muted-foreground tabular-nums">
          {rowDate(date)}
        </time>
        <div className="min-w-0">
          <h3 className="text-lg sm:text-xl font-bold leading-snug transition-colors group-hover:text-primary-text">
            {title}
          </h3>
          {description && (
            <p className="mt-1 text-[14.5px] leading-relaxed text-muted-foreground line-clamp-2">
              {description}
            </p>
          )}
        </div>
        <div className="flex sm:flex-col items-center sm:items-end gap-3 sm:gap-2 mt-1 sm:mt-0 text-[13px] text-muted-foreground">
          {category && <Category name={category} />}
          <span className="tabular-nums">{minutes}분</span>
        </div>
      </Link>
    </li>
  );
}
