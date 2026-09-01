"use client";
import { useEffect, useRef } from "react";

/**
 * Wraps hero media and applies a scroll-based parallax.
 * The inner element is taller than its container (130 %) and offset upward
 * so there are no gaps at any scroll position through the hero section.
 */
export default function HeroParallax({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = window.innerWidth < 768;

    if (reduceMotion || isMobile) return;

    const el = ref.current;
    if (!el) return;

    let rafId: number;
    const SPEED = 0.2;

    const update = () => {
      if (el) el.style.transform = `translateY(${window.scrollY * SPEED}px)`;
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={ref}
      className="absolute w-full will-change-transform"
      style={{ top: "-15%", height: "130%" }}
    >
      {children}
    </div>
  );
}
