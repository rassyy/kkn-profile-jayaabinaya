"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, Sparkles } from "lucide-react";
import type { TeamMember } from "@/data/team";
import type { Division } from "@/data/divisions";
import Lanyard from "./ReactBitsLanyard";
import { Magnetic } from "./Magnetic";

interface LanyardShowcaseProps {
  member: TeamMember;
  division: Division;
  memberIndex: number;
  totalMembers: number;
  onPrev: () => void;
  onNext: () => void;
  onOpenDossier: () => void;
}

type CardFinish = "glossy" | "holographic" | "matte";

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
      if (lines.length === maxLines) break;
    } else {
      line = test;
    }
  }
  if (lines.length < maxLines && line) lines.push(line);
  return lines;
}

function loadImg(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function isFullCardImage(img: HTMLImageElement): boolean {
  return img.width > 0 && img.height / img.width >= 1.45;
}

function drawContainCard(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cw: number,
  ch: number
) {
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, cw, ch);
  const scale = Math.min(cw / img.width, ch / img.height);
  const dw = img.width * scale;
  const dh = img.height * scale;
  const dx = (cw - dw) / 2;
  const dy = (ch - dh) / 2;
  ctx.drawImage(img, dx, dy, dw, dh);
}

function createFrontDataUrl(
  member: TeamMember,
  division: Division,
  logoImg: HTMLImageElement | null,
  photoImg: HTMLImageElement | null
): string {
  const c = document.createElement("canvas");
  c.width = 800;
  c.height = 1125;
  const ctx = c.getContext("2d")!;

  if (photoImg && isFullCardImage(photoImg)) {
    drawContainCard(ctx, photoImg, c.width, c.height);
    return c.toDataURL("image/png");
  }

  ctx.fillStyle = "#FAF9F5";
  ctx.fillRect(0, 0, c.width, c.height);

  if (logoImg) {
    ctx.drawImage(logoImg, 56, 128, 54, 54);
  }
  ctx.fillStyle = "#0A2416";
  ctx.font = "700 28px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText("Jaya Abinaya", 124, 156);
  ctx.fillStyle = "rgba(10,36,22,0.45)";
  ctx.font = "500 17px monospace";
  ctx.fillText("UIN MALANG · 2026", 124, 180);

  ctx.fillStyle = division.accentHex;
  ctx.beginPath();
  ctx.roundRect(c.width - 152, 134, 96, 42, 21);
  ctx.fill();
  ctx.fillStyle = "#FAF9F5";
  ctx.font = "700 20px monospace";
  ctx.textAlign = "center";
  ctx.fillText(division.code, c.width - 104, 162);
  ctx.textAlign = "left";

  ctx.fillStyle = "rgba(10,36,22,0.09)";
  ctx.fillRect(56, 208, c.width - 112, 2);

  const px = 56;
  const py = 238;
  const pw = c.width - 112;
  const ph = 548;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 24);
  ctx.clip();

  if (photoImg) {
    const scale = Math.max(pw / photoImg.width, ph / photoImg.height);
    const dw = photoImg.width * scale;
    const dh = photoImg.height * scale;
    ctx.drawImage(photoImg, px + (pw - dw) / 2, py + (ph - dh) / 2, dw, dh);
  } else {
    const grad = ctx.createLinearGradient(px, py, px + pw, py + ph);
    grad.addColorStop(0, "#0D3B23");
    grad.addColorStop(1, "#071C11");
    ctx.fillStyle = grad;
    ctx.fillRect(px, py, pw, ph);

    ctx.strokeStyle = "rgba(223,150,10,0.22)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px + pw / 2, py + ph / 2, 148, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#FAF9F5";
    ctx.font = "300 164px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(member.initials, px + pw / 2, py + ph / 2 + 4);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
  }
  ctx.restore();

  ctx.fillStyle = "#0A2416";
  ctx.font = "700 42px 'Plus Jakarta Sans', system-ui, sans-serif";
  const lines = wrapText(ctx, member.name, c.width - 112, 2);
  lines.forEach((line, i) => {
    ctx.fillText(line, 56, 852 + i * 50);
  });

  const roleY = lines.length > 1 ? 960 : 918;
  ctx.fillStyle = division.accentHex;
  ctx.font = "600 28px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText(member.role, 56, roleY);

  ctx.fillStyle = "rgba(10,36,22,0.1)";
  ctx.fillRect(56, 1008, c.width - 112, 2);

  ctx.fillStyle = "rgba(10,36,22,0.58)";
  ctx.font = "500 22px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText(member.programStudi, 56, 1060);

  ctx.fillStyle = "#0A2416";
  ctx.font = "600 22px monospace";
  ctx.textAlign = "right";
  ctx.fillText(member.nim, c.width - 56, 1060);
  ctx.textAlign = "left";

  return c.toDataURL("image/png");
}

function createBackDataUrl(
  member: TeamMember,
  division: Division,
  logoImg: HTMLImageElement | null,
  candidImg: HTMLImageElement | null
): string {
  const c = document.createElement("canvas");
  c.width = 800;
  c.height = 1125;
  const ctx = c.getContext("2d")!;

  if (candidImg && isFullCardImage(candidImg)) {
    drawContainCard(ctx, candidImg, c.width, c.height);
    return c.toDataURL("image/png");
  }

  ctx.fillStyle = "#071C11";
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.fillStyle = "#DF960A";
  ctx.font = "600 21px monospace";
  ctx.fillText("CANDID", 56, 152);

  ctx.fillStyle = "rgba(250,249,245,0.42)";
  ctx.textAlign = "right";
  ctx.fillText(division.code, c.width - 56, 152);
  ctx.textAlign = "left";

  ctx.fillStyle = "rgba(250,249,245,0.12)";
  ctx.fillRect(56, 184, c.width - 112, 2);

  if (candidImg) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(56, 224, c.width - 112, 540, 24);
    ctx.clip();
    const pw = c.width - 112;
    const ph = 540;
    const scale = Math.max(pw / candidImg.width, ph / candidImg.height);
    const dw = candidImg.width * scale;
    const dh = candidImg.height * scale;
    ctx.drawImage(candidImg, 56 + (pw - dw) / 2, 224 + (ph - dh) / 2, dw, dh);
    ctx.restore();
  } else {
    ctx.fillStyle = "#FAF9F5";
    ctx.font = "600 44px 'Plus Jakarta Sans', system-ui, sans-serif";
    const candidLines = wrapText(
      ctx,
      `"${member.candidCaption}"`,
      c.width - 112,
      4
    );
    candidLines.forEach((line, i) => {
      ctx.fillText(line, 56, 326 + i * 58);
    });

    ctx.fillStyle = "#DF960A";
    ctx.fillRect(56, 594, 84, 3);

    ctx.fillStyle = "rgba(250,249,245,0.7)";
    ctx.font = "400 28px 'Plus Jakarta Sans', system-ui, sans-serif";
    const quoteLines = wrapText(ctx, member.quote, c.width - 112, 4);
    quoteLines.forEach((line, i) => {
      ctx.fillText(line, 56, 658 + i * 44);
    });
  }

  ctx.fillStyle = "rgba(250,249,245,0.12)";
  ctx.fillRect(56, 944, c.width - 112, 2);

  if (logoImg) {
    ctx.fillStyle = "#FAF9F5";
    ctx.beginPath();
    ctx.arc(92, 1016, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.drawImage(logoImg, 64, 988, 56, 56);
  }

  ctx.fillStyle = "#FAF9F5";
  ctx.font = "600 24px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText(division.fullName, 148, 1010);

  ctx.fillStyle = "#DF960A";
  ctx.font = "500 19px monospace";
  ctx.fillText("DESA GADUNGAN · 2026", 148, 1042);

  return c.toDataURL("image/png");
}

function createStrapDataUrl(accentHex: string, code: string): string {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 192;
  const ctx = c.getContext("2d")!;

  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.fillStyle = "rgba(250,249,245,0.22)";
  for (let x = 0; x < c.width; x += 24) {
    ctx.fillRect(x, 14, 12, 3);
    ctx.fillRect(x, c.height - 17, 12, 3);
  }

  ctx.fillStyle = "#FAF9F5";
  ctx.font = "700 42px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`JAYA ABINAYA  ·  ${code}  ·  2026`, c.width / 2, c.height / 2 + 2);

  return c.toDataURL("image/png");
}

export function LanyardShowcase({
  member,
  division,
  memberIndex,
  totalMembers,
  onPrev,
  onNext,
  onOpenDossier,
}: LanyardShowcaseProps) {
  const [textures, setTextures] = useState<{
    front?: string;
    back?: string;
    strap?: string;
  }>({});
  const [finish, setFinish] = useState<CardFinish>("glossy");

  useEffect(() => {
    let active = true;
    Promise.all([
      loadImg("/images/logo/emblem-full.png"),
      member.photoFormal ? loadImg(member.photoFormal) : Promise.resolve(null),
      member.photoCandid ? loadImg(member.photoCandid) : Promise.resolve(null),
    ]).then(([logoImg, formalImg, candidImg]) => {
      if (!active) return;
      const isCustomIdCard = Boolean(
        (formalImg && isFullCardImage(formalImg)) ||
          (candidImg && isFullCardImage(candidImg))
      );
      setTextures({
        front: createFrontDataUrl(member, division, logoImg, formalImg),
        back: createBackDataUrl(member, division, logoImg, candidImg),
        strap: isCustomIdCard
          ? "/images/lanyard/strap-custom.png"
          : createStrapDataUrl(division.accentHex, division.code),
      });
    });

    return () => {
      active = false;
    };
  }, [member, division]);

  const cycleFinish = () => {
    setFinish((prev) =>
      prev === "glossy"
        ? "holographic"
        : prev === "holographic"
          ? "matte"
          : "glossy"
    );
  };

  return (
    <div className="flex flex-col">
      {/* 100% Silent, Zero-Clutter 3D Lanyard Stage */}
      <div
        data-cursor="TARIK 3D"
        className="relative h-[500px] sm:h-[550px] min-h-[500px] sm:min-h-[550px] shrink-0 w-full overflow-hidden rounded-3xl border border-[#0A2416]/8 bg-[#F4F2EC]"
        style={{ height: "540px" }}
      >
        <Lanyard
          frontImage={textures.front}
          backImage={textures.back}
          strapImage={textures.strap ?? "/images/lanyard/strap-custom.png"}
          strapColor="#0E5B32"
          cardColor="#FAF9F5"
          orientation="portrait"
          finish={finish}
          metal="gold"
          cornerRadius={0.45}
          size={0.57}
          strapLength={0.37}
          strapWidth={0.95}
          breeze={0.3}
          interactive={true}
          intro={true}
        />
      </div>

      {/* Minimal Below-Stage Controls */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Anggota sebelumnya"
            onClick={onPrev}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#0A2416]/12 bg-[#FAF9F5] text-[#0A2416] transition hover:border-[#0A2416]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="font-mono text-xs tabular-nums text-[#0A2416]/50 px-1">
            {String(memberIndex + 1).padStart(2, "0")} /{" "}
            {String(totalMembers).padStart(2, "0")}
          </span>
          <button
            type="button"
            aria-label="Anggota berikutnya"
            onClick={onNext}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#0A2416]/12 bg-[#FAF9F5] text-[#0A2416] transition hover:border-[#0A2416]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <Magnetic strength={0.18}>
            <button
              type="button"
              onClick={cycleFinish}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#0A2416]/12 bg-[#FAF9F5] px-3.5 py-2 text-xs font-medium capitalize text-[#0A2416]/80 transition hover:border-[#0A2416] hover:text-[#0A2416]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#DF960A]" />
              {finish}
            </button>
          </Magnetic>
          <Magnetic strength={0.18}>
            <button
              type="button"
              onClick={onOpenDossier}
              data-cursor="DETAIL"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0A2416] px-4 py-2 text-xs font-medium text-[#FAF9F5] transition hover:bg-[#0D4F2E]"
            >
              <Expand className="h-3.5 w-3.5 text-[#DF960A]" />
              Detail
            </button>
          </Magnetic>
        </div>
      </div>
    </div>
  );
}
