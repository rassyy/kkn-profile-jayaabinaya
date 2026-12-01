"use client";

import { useCallback, useState } from "react";
import type { KkmContentPayload } from "@/lib/types";
import { SmoothScrollProvider } from "./SmoothScrollProvider";
import { CustomCursor } from "./CustomCursor";
import { OpeningCurtain } from "./OpeningCurtain";
import { FloatingNav } from "./FloatingNav";
import { HeroSection } from "./HeroSection";
import { LogoPhilosophySection } from "./LogoPhilosophySection";
import { SquadSection } from "./SquadSection";
import { ProgramsSection } from "./ProgramsSection";
import { FieldJournalSection } from "./FieldJournalSection";
import { LocationSection } from "./LocationSection";
import { ColophonFooter } from "./ColophonFooter";

interface KkmLandingClientProps {
  content?: KkmContentPayload;
}

export function KkmLandingClient({ content }: KkmLandingClientProps) {
  const [showCurtain, setShowCurtain] = useState(true);
  const [curtainRunId, setCurtainRunId] = useState(0);

  const handleComplete = useCallback(() => {
    setShowCurtain(false);
  }, []);

  const handleReplayIntro = useCallback(() => {
    setCurtainRunId((n) => n + 1);
    setShowCurtain(true);
  }, []);

  return (
    <SmoothScrollProvider locked={showCurtain}>
      <CustomCursor />

      <OpeningCurtain
        key={curtainRunId}
        visible={showCurtain}
        onComplete={handleComplete}
      />

      <FloatingNav
        onReplayIntro={handleReplayIntro}
        memberCount={content?.team.length}
      />

      <main>
        <HeroSection
          site={content?.site}
          memberCount={content?.team.length}
          programCount={content?.programs.length}
        />
        <LogoPhilosophySection />
        <SquadSection members={content?.team} site={content?.site} />
        <ProgramsSection
          programs={content?.programs}
          routines={content?.routines}
          site={content?.site}
        />
        <FieldJournalSection
          polaroids={content?.polaroids}
          bentoArchive={content?.bentoArchive}
        />
        <LocationSection site={content?.site} />
      </main>

      <ColophonFooter site={content?.site} />
    </SmoothScrollProvider>
  );
}
