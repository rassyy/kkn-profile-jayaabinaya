"use client";

import { useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useTransform,
  type PanInfo,
} from "framer-motion";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Camera, MapPin, X } from "lucide-react";
import {
  BENTO_ARCHIVE,
  POLAROID_STACK,
  type BentoArchiveItem,
  type GalleryCategory,
  type PolaroidFrame,
} from "@/data/gallery";

const CATEGORIES: GalleryCategory[] = [
  "Semua",
  "Pra-KKM",
  "Proker",
  "Warga",
  "Kebersamaan",
];

interface DraggableTopCardProps {
  frame: PolaroidFrame;
  onDismiss: () => void;
}

function DraggableTopCard({ frame, onDismiss }: DraggableTopCardProps) {
  const dragX = useMotionValue(0);
  const dragRotate = useTransform(dragX, [-220, 0, 220], [-14, 0, 14]);
  const dragOpacity = useTransform(dragX, [-260, 0, 260], [0.55, 1, 0.55]);

  const handleDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (Math.abs(info.offset.x) > 78 || Math.abs(info.velocity.x) > 400) {
      onDismiss();
    }
  };

  return (
    <motion.div
      style={{ zIndex: 20, x: dragX, rotate: dragRotate, opacity: dragOpacity }}
      initial={{ scale: 0.94, opacity: 0, y: 14 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{
        x: 240,
        rotate: 12,
        opacity: 0,
        transition: { duration: 0.24 },
      }}
      transition={{ type: "spring", stiffness: 290, damping: 26 }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.85}
      whileDrag={{ scale: 1.02, cursor: "grabbing" }}
      onDragEnd={handleDragEnd}
      className="absolute inset-0 cursor-grab rounded-2xl border border-[#0A2416]/12 bg-white p-3 pb-4 shadow-[0_18px_46px_rgba(10,36,22,0.09)]"
    >
      <div className="relative h-[265px] sm:h-[280px] w-full overflow-hidden rounded-xl bg-[#F4F2EC]">
        {frame.imageUrl ? (
          <Image
            src={frame.imageUrl}
            alt={frame.title}
            fill
            unoptimized={frame.imageUrl.startsWith("/api/uploads/")}
            sizes="336px"
            className="object-cover pointer-events-none"
          />
        ) : (
          <div className="flex h-full w-full flex-col justify-between p-5 text-[#0A2416]">
            <div className="flex items-center justify-between font-mono text-[10px] text-[#0A2416]/45">
              <span>{frame.dateStamp}</span>
              <Camera className="h-3.5 w-3.5 text-[#DF960A]" />
            </div>

            <p className="my-auto text-xl font-semibold tracking-[-0.025em] leading-snug text-[#0A2416]">
              {frame.title}
            </p>

            <div className="flex items-center gap-1.5 text-[11px] text-[#0A2416]/55">
              <MapPin className="h-3 w-3 text-[#DF960A]" />
              <span>{frame.location}</span>
            </div>
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-2 px-1">
        <span className="text-sm font-medium tracking-[-0.015em] text-[#0A2416] truncate">
          {frame.title}
        </span>
        <span className="font-mono text-[10px] text-[#0A2416]/45 shrink-0">
          {frame.dateStamp}
        </span>
      </div>
    </motion.div>
  );
}

interface FieldJournalSectionProps {
  polaroids?: PolaroidFrame[];
  bentoArchive?: BentoArchiveItem[];
}

export function FieldJournalSection({
  polaroids,
  bentoArchive,
}: FieldJournalSectionProps) {
  const initialDeck =
    polaroids && polaroids.length > 0 ? polaroids : POLAROID_STACK;
  const activeArchive =
    bentoArchive && bentoArchive.length > 0 ? bentoArchive : BENTO_ARCHIVE;

  const [deck, setDeck] = useState<PolaroidFrame[]>(initialDeck);
  const [activeCategory, setActiveCategory] =
    useState<GalleryCategory>("Semua");
  const [lightboxItem, setLightboxItem] = useState<BentoArchiveItem | null>(
    null
  );

  const cycleNext = () => setDeck((prev) => [...prev.slice(1), prev[0]]);
  const cyclePrev = () =>
    setDeck((prev) => [prev[prev.length - 1], ...prev.slice(0, -1)]);

  const filteredArchive =
    activeCategory === "Semua"
      ? activeArchive
      : activeArchive.filter((item) => item.category === activeCategory);

  const topFrame = deck[0];

  return (
    <section
      id="jurnal"
      className="relative border-t border-[#0A2416]/10 bg-[#FAF9F5] py-24 sm:py-32 text-[#0A2416]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Full v4 Heading (Clean, without instructional clutter) */}
        <div className="pb-12">
          <span className="font-mono text-xs text-[#0D4F2E]">
            Jurnal Lapangan
          </span>
          <h2 className="mt-3 max-w-2xl text-3xl sm:text-5xl font-semibold tracking-[-0.04em] leading-[1.03]">
            Dokumentasi perjalanan di Desa Gadungan.
          </h2>
        </div>

        {/* PART 1: Clean Draggable Archival Photo Stack */}
        <div className="border-t border-[#0A2416]/10 pt-14 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 flex flex-col items-center">
            <div
              data-cursor="GESER"
              className="relative h-[380px] sm:h-[400px] w-full max-w-[336px] select-none"
            >
              <AnimatePresence initial={false}>
                {deck
                  .slice(1, 4)
                  .reverse()
                  .map((frame, reversedIdx, sliced) => {
                    const depth = sliced.length - reversedIdx;
                    return (
                      <motion.div
                        key={frame.id}
                        style={{ zIndex: 20 - depth }}
                        animate={{
                          scale: 1 - depth * 0.045,
                          y: depth * 12,
                          rotate: frame.tiltDeg * 0.75,
                          opacity: 1 - depth * 0.16,
                        }}
                        transition={{
                          type: "spring",
                          stiffness: 280,
                          damping: 26,
                        }}
                        className="pointer-events-none absolute inset-0 rounded-2xl border border-[#0A2416]/12 bg-white p-3 pb-4 shadow-[0_14px_34px_rgba(10,36,22,0.06)]"
                      >
                        <div className="h-[265px] sm:h-[280px] w-full rounded-xl bg-[#F4F2EC]" />
                      </motion.div>
                    );
                  })}

                <DraggableTopCard
                  key={topFrame.id}
                  frame={topFrame}
                  onDismiss={cycleNext}
                />
              </AnimatePresence>
            </div>

            <div className="mt-7 flex items-center gap-2.5">
              <button
                type="button"
                aria-label="Foto sebelumnya"
                onClick={cyclePrev}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#0A2416]/15 text-[#0A2416] transition hover:border-[#0A2416]"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Foto berikutnya"
                onClick={cycleNext}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#0A2416] text-[#FAF9F5] transition hover:bg-[#0D4F2E]"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={topFrame.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="border-t border-[#0A2416]/12 pt-6"
              >
                <span className="font-mono text-xs text-[#DF960A]">
                  {topFrame.dateStamp} · {topFrame.location}
                </span>
                <h3 className="mt-2.5 text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[#0A2416]">
                  {topFrame.title}
                </h3>
                <p className="mt-3 max-w-lg text-sm sm:text-base leading-relaxed text-[#0A2416]/68">
                  {topFrame.caption}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* PART 2: Minimalist Photography Contact Sheet */}
        <div className="mt-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#0A2416]/10">
            <h3 className="pb-3.5 text-xl sm:text-2xl font-semibold tracking-[-0.025em] text-[#0A2416]">
              Arsip Kegiatan
            </h3>

            <div className="flex items-center gap-5 overflow-x-auto text-xs">
              {CATEGORIES.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`relative shrink-0 cursor-pointer pb-3.5 transition-colors ${
                      active
                        ? "font-semibold text-[#0A2416]"
                        : "text-[#0A2416]/45 hover:text-[#0A2416]"
                    }`}
                  >
                    {cat}
                    {active && (
                      <motion.span
                        layoutId="contact-tab-line"
                        className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#0A2416]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <motion.div
            layout
            className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-9"
          >
            <AnimatePresence mode="popLayout">
              {filteredArchive.map((item) => (
                <motion.button
                  key={item.id}
                  type="button"
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  onClick={() => setLightboxItem(item)}
                  data-cursor="LIHAT"
                  className="group cursor-pointer text-left"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#0A2416]/10 bg-[#F4F2EC] transition-colors group-hover:border-[#0A2416]/30">
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.title}
                        fill
                        unoptimized={item.imageUrl.startsWith("/api/uploads/")}
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col justify-between p-5">
                        <span className="font-mono text-[10px] text-[#0D4F2E]/70">
                          {item.category}
                        </span>
                        <div className="my-auto flex items-center justify-center">
                          <Camera className="h-5 w-5 text-[#0D4F2E]/35 transition-transform duration-300 group-hover:scale-110 group-hover:text-[#DF960A]" />
                        </div>
                        <span className="font-mono text-[10px] text-[#0A2416]/40">
                          {item.dateLabel}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="mt-3">
                    <h4 className="text-base font-semibold tracking-[-0.02em] text-[#0A2416] group-hover:text-[#0D4F2E] transition-colors">
                      {item.title}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-[#0A2416]/60 line-clamp-2">
                      {item.description}
                    </p>
                  </div>
                </motion.button>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxItem(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#071C11]/70 p-4 backdrop-blur-sm"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={lightboxItem.title}
              initial={{ opacity: 0, scale: 0.96, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 14 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-3xl border border-[#0A2416]/12 bg-[#FAF9F5] p-6 text-[#0A2416] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#0A2416]/10 pb-3">
                <span className="font-mono text-xs text-[#0D4F2E]">
                  {lightboxItem.category} · {lightboxItem.dateLabel}
                </span>
                <button
                  type="button"
                  aria-label="Tutup preview"
                  onClick={() => setLightboxItem(null)}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#0A2416]/60 hover:bg-[#0A2416]/8 hover:text-[#0A2416]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="relative mt-5 aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#F4F2EC]">
                {lightboxItem.imageUrl ? (
                  <Image
                    src={lightboxItem.imageUrl}
                    alt={lightboxItem.title}
                    fill
                    unoptimized={lightboxItem.imageUrl.startsWith(
                      "/api/uploads/"
                    )}
                    sizes="(max-width: 640px) 92vw, 480px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                    <Camera className="h-6 w-6 text-[#DF960A]" />
                    <p className="mt-3 text-xl font-semibold tracking-[-0.02em] text-[#0A2416]">
                      {lightboxItem.title}
                    </p>
                  </div>
                )}
              </div>

              {lightboxItem.imageUrl && (
                <h4 className="mt-4 text-lg font-semibold tracking-[-0.02em] text-[#0A2416]">
                  {lightboxItem.title}
                </h4>
              )}

              <p className="mt-4 text-sm leading-relaxed text-[#0A2416]/70">
                {lightboxItem.description}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
