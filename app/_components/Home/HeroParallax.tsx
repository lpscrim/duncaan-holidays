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
    // Respect user motion preference
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const el = ref.current;
    if (!el) return;

    let rafId: number;
    const SPEED = 0.35; // image scrolls at 35 % of page scroll speed

    const update = () => {
      if (el) el.style.transform = `translateY(${window.scrollY * SPEED}px)`;
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update(); // set initial position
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
      // Extra height so translation never reveals a gap above or below.
      // top: -15 % offsets the upward overshoot; 130 % height fills the rest.
      style={{ top: "-15%", height: "130%" }}
    >
      {children}
    </div>
  );
}
