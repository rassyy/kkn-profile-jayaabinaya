import { KkmLandingClient } from "@/components/KkmLandingClient";
import { getCachedKkmContent } from "@/lib/content";

export default async function HomePage() {
  const content = await getCachedKkmContent();
  return <KkmLandingClient content={content} />;
}
