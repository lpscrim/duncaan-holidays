"use client";

import { useEffect, useRef, useState } from "react";

// The embedded map swallows wheel and touch events, which stops the page
// scrolling. A cover keeps it inert until it is clicked or tapped.
export default function LocationMap({ title, src }: { title: string; src: string }) {
  const [active, setActive] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!active) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!wrapperRef.current?.contains(e.target as Node)) setActive(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [active]);

  return (
    <div
      ref={wrapperRef}
      className="absolute inset-0"
      onPointerLeave={(e) => {
        // Touch fires this on every finger lift, so only mice deactivate here
        if (e.pointerType === "mouse") setActive(false);
      }}
    >
      <iframe
        title={title}
        src={src}
        className="h-full w-full border-0"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
      {!active && (
        // Hidden from keyboard and screen readers: they can reach the map directly
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={() => setActive(true)}
          className="absolute inset-0 flex cursor-pointer items-end justify-center pb-4"
        >
          <span className="rounded-md bg-foreground/80 px-3 py-1.5 text-sm text-background">
            Click to use map
          </span>
        </button>
      )}
    </div>
  );
}
