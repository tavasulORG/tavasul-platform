import { AboutHero } from "@/components/about/AboutHero";
import { WhoWeAre } from "@/components/about/WhoWeAre";
import { OurStory } from "@/components/about/OurStory";
import { VisionMission } from "@/components/about/VisionMission";
import { Goals } from "@/components/about/Goals";
import { Values } from "@/components/about/Values";
import { TargetGroups } from "@/components/about/TargetGroups";
import { WhyPartner } from "@/components/about/WhyPartner";
import { TheoryOfChange } from "@/components/about/TheoryOfChange";
import { Governance } from "@/components/about/Governance";
import { AboutCta } from "@/components/about/AboutCta";

/**
 * Unified About page, in the order of the association's organizational profile. Section ids
 * (#who-we-are, #story, #vision, #goals, #values, #target-groups, #why-partner,
 * #theory-of-change, #governance, #partners) are anchor targets; the older ones also receive
 * the redirects in next.config.ts for the former sub-pages.
 */
export default function AboutPage() {
  return (
    <div>
      <AboutHero />
      <WhoWeAre />
      <OurStory />
      <VisionMission />
      <Goals />
      <Values />
      <TargetGroups />
      <WhyPartner />
      <TheoryOfChange />
      <Governance />
      <AboutCta />
    </div>
  );
}
