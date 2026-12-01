"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState<string>("");
  const [hoverInteractive, setHoverInteractive] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Only activate on fine-pointer (mouse/trackpad) desktop devices
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (!finePointer || reduced) return;

    setEnabled(true);
  }, []);

  useEffect(() => {
    if (!enabled || !dotRef.current) return;

    const el = dotRef.current;
    const xTo = gsap.quickTo(el, "x", { duration: 0.24, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.24, ease: "power3.out" });

    const onMove = (e: PointerEvent) => {
      setVisible(true);
      xTo(e.clientX);
      yTo(e.clientY);

      const target = e.target as HTMLElement | null;
      const tagged = target?.closest("[data-cursor]") as HTMLElement | null;
      if (tagged) {
        setLabel(tagged.getAttribute("data-cursor") ?? "");
        setHoverInteractive(true);
        return;
      }

      setLabel("");
      const interactive = target?.closest(
        'a, button, [role="button"]'
      ) as HTMLElement | null;
      setHoverInteractive(Boolean(interactive));
    };

    const onLeave = () => setVisible(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      className={`pointer-events-none fixed left-0 top-0 z-[60] -translate-x-1/2 -translate-y-1/2 transition-opacity duration-200 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        className={`flex items-center justify-center rounded-full transition-all duration-200 ease-out ${
          label
            ? "h-8 bg-[#0A2416] px-3.5 text-[10px] font-mono font-medium uppercase tracking-[0.14em] text-[#FAF9F5] shadow-[0_10px_28px_rgba(7,28,17,0.28)] ring-1 ring-[#DF960A]/50"
            : hoverInteractive
              ? "h-7 w-7 border border-[#0D4F2E]/60 bg-[#DF960A]/20 backdrop-blur-[1px]"
              : "h-2.5 w-2.5 bg-[#0D4F2E]"
        }`}
      >
        {label}
      </div>
    </div>
  );
}
