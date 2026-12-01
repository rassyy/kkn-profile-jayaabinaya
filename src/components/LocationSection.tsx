"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Compass, Globe2, Lock, Unlock } from "lucide-react";
import { SITE_INFO } from "@/data/site";
import type { SiteSettingsData } from "@/lib/types";
import { Magnetic } from "./Magnetic";

type MapLayerMode = "satellite" | "roadmap";
type ZoomPreset = 16 | 13;

interface LocationSectionProps {
  site?: SiteSettingsData;
}

export function LocationSection({ site }: LocationSectionProps) {
  const activeSite = site ?? SITE_INFO;
  const [layer, setLayer] = useState<MapLayerMode>("satellite");
  const [zoom, setZoom] = useState<ZoomPreset>(16);
  const [interactiveMap, setInteractiveMap] = useState(false);

  const { lat, lng, label, distanceFromCampus, googleMapsUrl, googleEarthUrl } =
    activeSite.location;

  const mapTypeParam = layer === "satellite" ? "k" : "m";
  const embedSrc = `https://maps.google.com/maps?q=${lat},${lng}&t=${mapTypeParam}&z=${zoom}&ie=UTF8&iwloc=&output=embed`;

  return (
    <section
      id="lokasi"
      className="relative border-t border-[#0A2416]/10 bg-[#FAF9F5] py-24 sm:py-32 text-[#0A2416]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Clean Heading + View Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10">
          <div>
            <span className="font-mono text-xs text-[#0D4F2E]">
              Lokasi Pengabdian
            </span>
            <h2 className="mt-3 text-3xl sm:text-5xl font-semibold tracking-[-0.04em] leading-[1.03]">
              Desa Gadungan, Wates.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#0A2416]/62">
              {activeSite.address}
            </p>
          </div>

          {/* Minimalist Mode & Scale Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex rounded-full border border-[#0A2416]/12 bg-[#F4F2EC] p-1 text-xs">
              <button
                type="button"
                onClick={() => setLayer("satellite")}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 font-medium transition ${
                  layer === "satellite"
                    ? "bg-[#0A2416] text-[#FAF9F5]"
                    : "text-[#0A2416]/60 hover:text-[#0A2416]"
                }`}
              >
                Satelit
              </button>
              <button
                type="button"
                onClick={() => setLayer("roadmap")}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 font-medium transition ${
                  layer === "roadmap"
                    ? "bg-[#0A2416] text-[#FAF9F5]"
                    : "text-[#0A2416]/60 hover:text-[#0A2416]"
                }`}
              >
                Peta
              </button>
            </div>

            <div className="inline-flex rounded-full border border-[#0A2416]/12 bg-[#F4F2EC] p-1 text-xs">
              <button
                type="button"
                onClick={() => setZoom(16)}
                className={`cursor-pointer rounded-full px-3 py-1.5 font-medium transition ${
                  zoom === 16
                    ? "bg-[#0A2416] text-[#FAF9F5]"
                    : "text-[#0A2416]/60 hover:text-[#0A2416]"
                }`}
              >
                Desa
              </button>
              <button
                type="button"
                onClick={() => setZoom(13)}
                className={`cursor-pointer rounded-full px-3 py-1.5 font-medium transition ${
                  zoom === 13
                    ? "bg-[#0A2416] text-[#FAF9F5]"
                    : "text-[#0A2416]/60 hover:text-[#0A2416]"
                }`}
              >
                Wates
              </button>
            </div>
          </div>
        </div>

        {/* Wide Clean Satellite / Google Earth Viewport */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          style={{ height: "clamp(420px, 56vw, 520px)" }}
          className="group relative w-full overflow-hidden rounded-3xl border border-[#0A2416]/12 bg-[#071C11] shadow-[0_24px_60px_rgba(10,36,22,0.1)]"
        >
          {/* Real Google Satellite / Roadmap Iframe */}
          <iframe
            title="Peta Satelit Desa Gadungan, Kecamatan Wates, Kabupaten Kediri"
            src={embedSrc}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            style={{ width: "100%", height: "100%", border: 0 }}
            className={`block transition-all duration-500 ${
              interactiveMap ? "pointer-events-auto" : "pointer-events-none"
            } ${
              layer === "satellite"
                ? "contrast-[1.04] saturate-[0.94]"
                : "grayscale-[15%] contrast-[1.02]"
            }`}
          />

          {/* Subtle Atmospheric Bottom Scrim */}
          <div
            style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 144 }}
            className="pointer-events-none bg-gradient-to-t from-[#071C11]/80 via-[#071C11]/25 to-transparent"
          />

          {/* Clean Clickable Satellite Overlay (redirects straight to Google Maps when locked so page scroll stays smooth!) */}
          {!interactiveMap && (
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Buka Desa Gadungan di Google Maps"
              data-cursor="MAPS ↗"
              style={{ position: "absolute", inset: 0 }}
              className="z-10 flex items-center justify-center"
            >
              {/* Crisp Center Location Pin */}
              <div className="relative flex flex-col items-center">
                <span className="relative flex h-11 w-11 items-center justify-center">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#DF960A]/60" />
                  <span className="relative inline-flex h-4 w-4 rounded-full border-[2.5px] border-[#FAF9F5] bg-[#0D4F2E] shadow-lg" />
                </span>
                <span className="mt-2 rounded-full bg-[#FAF9F5]/95 px-3.5 py-1.5 text-xs font-semibold text-[#0A2416] shadow-lg backdrop-blur-md transition-transform duration-300 group-hover:scale-105">
                  {label} · Google Maps ↗
                </span>
              </div>
            </a>
          )}

          {/* Top-Right Subtle Map Pan Lock Toggle */}
          <button
            type="button"
            onClick={() => setInteractiveMap((v) => !v)}
            style={{ position: "absolute", right: 16, top: 16 }}
            className="z-20 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#FAF9F5]/92 px-3 py-1.5 text-[11px] font-medium text-[#0A2416] shadow-md backdrop-blur-md transition hover:bg-[#FAF9F5]"
          >
            {interactiveMap ? (
              <>
                <Unlock className="h-3 w-3 text-[#0D4F2E]" />
                Kunci Peta
              </>
            ) : (
              <>
                <Lock className="h-3 w-3 text-[#DF960A]" />
                Geser Peta
              </>
            )}
          </button>

          {/* Floating Clean Ivory Glass Action Bar */}
          <div
            style={{ position: "absolute", left: 16, right: 16, bottom: 16 }}
            className="z-20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#FAF9F5]/20 bg-[#FAF9F5]/92 px-5 py-3.5 text-[#0A2416] shadow-xl backdrop-blur-md"
          >
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#0D4F2E]">
                <Compass className="h-3.5 w-3.5 text-[#DF960A]" />
                {activeSite.coordinates}
              </span>
              <span className="hidden sm:inline text-[#0A2416]/25">·</span>
              <span className="text-[#0A2416]/65">{distanceFromCampus}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Magnetic strength={0.16}>
                <a
                  href={googleEarthUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#0A2416]/15 bg-[#FAF9F5] px-3.5 py-2 text-xs font-medium text-[#0A2416] transition hover:border-[#0A2416]"
                >
                  <Globe2 className="h-3.5 w-3.5 text-[#0D4F2E]" />
                  Google Earth 3D
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </Magnetic>

              <Magnetic strength={0.16}>
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0A2416] px-4 py-2 text-xs font-medium text-[#FAF9F5] transition hover:bg-[#0D4F2E]"
                >
                  Google Maps
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#DF960A]" />
                </a>
              </Magnetic>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
