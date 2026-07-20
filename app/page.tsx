import { SiteNavigation } from "@/components/home/navigation/site-navigation";
import { DistanceHero } from "@/components/home/sections/distance-hero/distance-hero";
import { PhotoRewritten } from "@/components/home/sections/photo-rewritten/photo-rewritten";

export default function Page() {
  return (
    <main>
      <SiteNavigation />
      <DistanceHero />
      <PhotoRewritten />
    </main>
  );
}
