"use client";

import { cn } from "@/lib/utils";
import { useNavTriggerStore } from "@/stores";
import { useShallow } from "zustand/shallow";

export default function Overlay() {
  const { open, navClose } = useNavTriggerStore(
    useShallow((state) => ({
      open: state.open,
      navClose: state.navClose,
    })),
  );

  return (
    <div
      aria-hidden
      onClick={() => navClose()}
      className={cn(
        "fixed inset-0 z-50 bg-black/55 2xl:hidden transition-opacity ease-out",
        open ? "opacity-100 duration-300" : "pointer-events-none opacity-0 duration-200",
      )}
    />
  );
}
