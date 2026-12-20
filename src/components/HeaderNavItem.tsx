"use client";

import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function HeaderNavItem({
  path,
  children,
}: {
  path: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const active = pathname === path;

  return (
    <Link
      href={path}
      aria-current={active ? "page" : undefined}
      className={cn(
        "px-2.5 py-1.5 rounded-md text-[15px] transition-colors",
        active
          ? "text-foreground font-semibold"
          : "text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </Link>
  );
}
