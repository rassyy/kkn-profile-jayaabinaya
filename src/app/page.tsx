import { Suspense } from "react";
import { connection } from "next/server";
import { KkmLandingClient } from "@/components/KkmLandingClient";
import { getFreshKkmContent } from "@/lib/content";

async function LiveHomeContent() {
  await connection();
  const content = getFreshKkmContent();
  return <KkmLandingClient content={content} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAF9F5]" />}>
      <LiveHomeContent />
    </Suspense>
  );
}
