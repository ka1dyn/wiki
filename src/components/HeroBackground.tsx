"use client";

import { useEffect, useRef } from "react";

/**
 * 히어로 글로우. 포인터를 그대로 따라가고(보간 없음), 볼트 패널·링크·버튼 위에서는 꺼진다.
 * 위치는 React state 대신 CSS 변수로 쓰고, 한 프레임에 한 번만 갱신한다.
 * 패널 근처에서는 패널 테두리에도 빛이 맺힌다 (.hero-vault::before, globals.css).
 */
export default function HeroBackground() {
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const glow = glowRef.current;
    const hero = glow?.parentElement;
    if (!glow || !hero) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const vault = hero.querySelector<HTMLElement>("[data-vault]");
    let x = 0,
      y = 0,
      vx = 0,
      vy = 0,
      raf = 0;

    const write = () => {
      raf = 0;
      hero.style.setProperty("--glow-x", `${x}px`);
      hero.style.setProperty("--glow-y", `${y}px`);
      vault?.style.setProperty("--light-x", `${vx}px`);
      vault?.style.setProperty("--light-y", `${vy}px`);
    };

    const move = (e: PointerEvent) => {
      const r = hero.getBoundingClientRect();
      x = e.clientX - r.left;
      y = e.clientY - r.top;
      if (vault) {
        const v = vault.getBoundingClientRect();
        vx = e.clientX - v.left;
        vy = e.clientY - v.top;
      }
      const overControl = (e.target as Element).closest("[data-vault], a, button");
      hero.toggleAttribute("data-lit", !overControl);
      if (!raf) raf = requestAnimationFrame(write);
    };
    const enter = (e: PointerEvent) => {
      move(e);
      write();
    };
    const leave = () => hero.removeAttribute("data-lit");

    hero.addEventListener("pointerenter", enter);
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", leave);
    return () => {
      hero.removeEventListener("pointerenter", enter);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return <div ref={glowRef} aria-hidden className="hero-glow" />;
}
