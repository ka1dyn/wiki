"use client";

import { useNavTriggerStore } from "@/stores";

export default function OpenNotesButton({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const navOpen = useNavTriggerStore((state) => state.navOpen);

  return (
    <button
      type="button"
      aria-controls="note-drawer"
      onClick={() => navOpen()}
      className={className}
    >
      {children}
    </button>
  );
}
