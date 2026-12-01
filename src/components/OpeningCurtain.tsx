"use client";

import { useEffect, useId, useRef } from "react";
import gsap from "gsap";
import Image from "next/image";

interface OpeningCurtainProps {
  visible: boolean;
  onComplete: () => void;
}

const WORDMARK_CHARS = "JAYA ABINAYA".split("");

export function OpeningCurtain({ visible, onComplete }: OpeningCurtainProps) {
  const maskId = useId().replace(/:/g, "");
  const rootRef = useRef<HTMLDivElement>(null);
  const backdropSvgRef = useRef<SVGSVGElement>(null);
  const backdropRectRef = useRef<SVGRectElement>(null);
  const maskBgRectRef = useRef<SVGRectElement>(null);
  const irisHoleRef = useRef<SVGCircleElement>(null);
  const irisRimRef = useRef<SVGCircleElement>(null);
  const ringAnchorRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const hasExitedRef = useRef(false);

  const handleSkip = () => {
    if (hasExitedRef.current) return;
    hasExitedRef.current = true;

    const tl = tlRef.current;
    if (tl && tl.labels.exit !== undefined) {
      tl.seek("exit");
      tl.play();
    } else {
      document.body.style.overflow = "";
      onComplete();
    }
  };

  useEffect(() => {
    if (!visible) return;
    hasExitedRef.current = false;
    document.body.style.overflow = "hidden";

    const root = rootRef.current;
    if (!root) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) {
      const t = window.setTimeout(() => {
        document.body.style.overflow = "";
        onComplete();
      }, 280);
      return () => {
        window.clearTimeout(t);
        document.body.style.overflow = "";
      };
    }

    let cancelled = false;
    let ctx: gsap.Context | null = null;
    let raf1 = 0;
    let raf2 = 0;

    // Wait 2 frames so initial paint & layout settle before measuring the exact ring coordinates
    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        if (cancelled) return;

        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const anchor = ringAnchorRef.current;
        const svg = backdropSvgRef.current;
        const hole = irisHoleRef.current;
        const rim = irisRimRef.current;
        const bgRect = backdropRectRef.current;
        const maskBg = maskBgRectRef.current;

        // Measure the EXACT center & radius of the emblem's loading ring in viewport pixels
        let cx = vw / 2;
        let cy = vh / 2;
        let startRadius = 90;

        if (anchor) {
          const rect = anchor.getBoundingClientRect();
          cx = rect.left + rect.width / 2;
          cy = rect.top + rect.height / 2;
          // In the ring's viewBox="0 0 200 200", the drawn circle has r=94
          startRadius = (rect.width / 2) * (94 / 100);
        }

        // Exact distance from ring center (cx, cy) to the farthest viewport corner
        const maxRadius =
          Math.max(
            Math.hypot(cx, cy),
            Math.hypot(vw - cx, cy),
            Math.hypot(cx, vh - cy),
            Math.hypot(vw - cx, vh - cy)
          ) + 28;

        // Lock backdrop SVG to 1:1 viewport CSS pixels so the iris is pixel-perfect
        if (svg && bgRect && maskBg && hole && rim) {
          svg.setAttribute("viewBox", `0 0 ${vw} ${vh}`);
          bgRect.setAttribute("width", `${vw}`);
          bgRect.setAttribute("height", `${vh}`);
          maskBg.setAttribute("width", `${vw}`);
          maskBg.setAttribute("height", `${vh}`);

          hole.setAttribute("cx", `${cx}`);
          hole.setAttribute("cy", `${cy}`);
          hole.setAttribute("r", "0");

          rim.setAttribute("cx", `${cx}`);
          rim.setAttribute("cy", `${cy}`);
          rim.setAttribute("r", `${startRadius}`);
        }

        ctx = gsap.context(() => {
          // Pure GPU-composited initial states
          gsap.set(".ring-draw", { strokeDasharray: 1, strokeDashoffset: 1 });
          gsap.set(".logo-tangan", { opacity: 0, y: 14, scale: 0.96 });
          gsap.set(".logo-gunung", { opacity: 0, y: 10, scale: 0.95 });
          gsap.set(".logo-padi", { opacity: 0, x: -10, rotation: -3, scale: 0.97 });
          gsap.set(".logo-arc", { opacity: 0, y: -8, scale: 1.03 });
          gsap.set(".brand-char", { yPercent: 120, opacity: 0 });
          gsap.set(".brand-word-track", { letterSpacing: "0.4em" });
          gsap.set(".brand-sub", { clipPath: "inset(0 50% 0 50%)", opacity: 0 });
          gsap.set(rim, { opacity: 0 });

          const irisState = { p: 0 };

          const tl = gsap.timeline({
            defaults: { ease: "expo.out" },
            onComplete: () => {
              document.body.style.overflow = "";
              onComplete();
            },
          });
          tlRef.current = tl;

          // 1. Delicate circular ring draws smoothly around the emblem
          tl.to(
            ".ring-draw",
            {
              strokeDashoffset: 0,
              duration: 0.95,
              stagger: 0.1,
              ease: "expo.inOut",
            },
            0.0
          )
            // 2. Crisp 4-layer emblem build-on
            .to(".logo-tangan", { opacity: 1, y: 0, scale: 1, duration: 0.56 }, 0.06)
            .to(".logo-gunung", { opacity: 1, y: 0, scale: 1, duration: 0.56 }, 0.18)
            .to(
              ".logo-padi",
              { opacity: 1, x: 0, rotation: 0, scale: 1, duration: 0.56 },
              0.3
            )
            .to(".logo-arc", { opacity: 1, y: 0, scale: 1, duration: 0.56 }, 0.42)
            // 3. Kinetic per-character ripple from center + tracking settle + center-wipe subtitle
            .to(
              ".brand-char",
              {
                yPercent: 0,
                opacity: 1,
                duration: 0.58,
                stagger: { each: 0.024, from: "center" },
                ease: "expo.out",
              },
              0.44
            )
            .to(
              ".brand-word-track",
              {
                letterSpacing: "0.26em",
                duration: 0.78,
                ease: "expo.out",
              },
              0.44
            )
            .to(
              ".brand-sub",
              {
                clipPath: "inset(0 0% 0 0%)",
                opacity: 1,
                duration: 0.58,
                ease: "expo.out",
              },
              0.68
            );

          // 4. Calm hold, then Circular Iris opens from the EXACT center & catches the loading ring!
          tl.addLabel("exit", 1.48);

          tl.to(
            ".logo-emblem-parts, .brand-lockup",
            {
              opacity: 0,
              scale: 0.93,
              duration: 0.3,
              ease: "power2.in",
            },
            "exit"
          )
            // Hand off the drawn emblem ring seamlessly to the expanding iris rim
            .set(".emblem-ring-svg", { opacity: 0 }, "exit+=0.06")
            .set(rim, { opacity: 0.55 }, "exit+=0.06")
            .to(
              irisState,
              {
                p: 1,
                duration: 0.88,
                ease: "expo.inOut",
                onUpdate: () => {
                  const holeR = irisState.p * maxRadius;
                  if (hole) hole.setAttribute("r", `${holeR}`);
                  if (rim) {
                    // Ring holds at exact startRadius until the expanding iris reaches it,
                    // then rides the iris edge smoothly outward to maxRadius!
                    const rimR = Math.max(startRadius, holeR);
                    rim.setAttribute("r", `${rimR}`);
                    const rimProgress = Math.max(
                      0,
                      (rimR - startRadius) / Math.max(1, maxRadius - startRadius)
                    );
                    rim.style.opacity = `${Math.max(0, 0.55 * (1 - rimProgress * 1.15))}`;
                  }
                },
              },
              "exit+=0.06"
            );
        }, root);
      });
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      ctx?.revert();
      tlRef.current = null;
      document.body.style.overflow = "";
    };
  }, [visible, onComplete]);

  if (!visible) return null;

  return (
    <div
      ref={rootRef}
      onClick={handleSkip}
      className="fixed inset-0 z-50 flex items-center justify-center select-none"
      role="presentation"
    >
      {/* Full-viewport Ivory-Stone Backdrop with Pixel-Exact Circular Iris Mask */}
      <svg
        ref={backdropSvgRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <mask id={`iris-${maskId}`}>
            <rect ref={maskBgRectRef} x="0" y="0" width="100%" height="100%" fill="white" />
            <circle ref={irisHoleRef} cx="50%" cy="50%" r="0" fill="black" />
          </mask>
        </defs>

        <rect
          ref={backdropRectRef}
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill="#F3F1EA"
          mask={`url(#iris-${maskId})`}
        />

        {/* Matching golden-hairline rim that hands off directly from the emblem loading ring */}
        <circle
          ref={irisRimRef}
          cx="50%"
          cy="50%"
          r="0"
          fill="none"
          stroke="#DF960A"
          strokeWidth="1.25"
        />
      </svg>

      {/* Centered 4-Layer Emblem + Subtle Drawn-On Ring + Understated Wordmark */}
      <div className="relative z-10 flex flex-col items-center">
        <div className="relative h-32 w-32 sm:h-40 sm:w-40">
          {/* Anchor box measured for 1:1 pixel alignment with the iris cutout */}
          <div
            ref={ringAnchorRef}
            className="emblem-ring-svg pointer-events-none absolute -inset-5 h-[calc(100%+2.5rem)] w-[calc(100%+2.5rem)]"
            aria-hidden="true"
          >
            <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90">
              <circle
                className="ring-draw"
                pathLength={1}
                cx="100"
                cy="100"
                r="94"
                stroke="#0D4F2E"
                strokeOpacity="0.16"
                strokeWidth="1"
                fill="none"
              />
              <circle
                className="ring-draw"
                pathLength={1}
                cx="100"
                cy="100"
                r="94"
                stroke="#DF960A"
                strokeOpacity="0.55"
                strokeWidth="1.25"
                fill="none"
              />
            </svg>
          </div>

          <div className="logo-emblem-parts absolute inset-0 will-change-transform">
            <div className="logo-tangan absolute inset-0 will-change-transform">
              <Image
                src="/images/logo/tangan.png"
                alt="Tangan"
                fill
                loading="eager"
                sizes="160px"
                className="object-contain"
              />
            </div>

            <div className="logo-gunung absolute inset-0 will-change-transform">
              <Image
                src="/images/logo/gunung.png"
                alt="Pegunungan Kelud"
                fill
                loading="eager"
                sizes="160px"
                className="object-contain"
              />
            </div>

            <div className="logo-padi absolute inset-0 will-change-transform">
              <Image
                src="/images/logo/padi.png"
                alt="Padi"
                fill
                loading="eager"
                sizes="160px"
                className="object-contain"
              />
            </div>

            <div className="logo-arc absolute inset-0 will-change-transform">
              <Image
                src="/images/logo/setengah-lingkaran.png"
                alt="Setengah Lingkaran"
                fill
                loading="eager"
                sizes="160px"
                className="object-contain"
              />
            </div>
          </div>
        </div>

        <div className="brand-lockup mt-8 flex flex-col items-center text-center will-change-transform">
          <div
            aria-label="Jaya Abinaya"
            className="brand-word-track overflow-hidden py-0.5 text-sm sm:text-base font-semibold uppercase tracking-[0.26em] text-[#0A2416]"
          >
            {WORDMARK_CHARS.map((ch, i) => (
              <span
                key={`${ch}-${i}`}
                aria-hidden="true"
                className="brand-char inline-block will-change-transform"
              >
                {ch === " " ? "\u00A0" : ch}
              </span>
            ))}
          </div>
          <span className="brand-sub mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#0A2416]/50 will-change-transform">
            Desa Gadungan · 2026
          </span>
        </div>
      </div>
    </div>
  );
}
