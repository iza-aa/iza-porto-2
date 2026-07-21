import { SiteFooter } from "@/components/home/footer/site-footer";
import { SiteNavigation } from "@/components/home/navigation/site-navigation";
import { BlankObject3D } from "@/components/global/blank-object-3d";
import { HowItMolds } from "@/components/home/sections/how-it-molds/how-it-molds";
import { NoTwoAlike } from "@/components/home/sections/no-two-alike/no-two-alike";
import { TheBlank } from "@/components/home/sections/the-blank/the-blank";
import { ThenItsPainted } from "@/components/home/sections/then-its-painted/then-its-painted";
import { UnboxIt } from "@/components/home/sections/unbox-it/unbox-it";

export default function Page() {
  return (
    <main>
      <BlankObject3D />
      <SiteNavigation />
      <TheBlank />
      <HowItMolds />
      <ThenItsPainted />
      <NoTwoAlike />
      <UnboxIt />
      <SiteFooter />
    </main>
  );
}
