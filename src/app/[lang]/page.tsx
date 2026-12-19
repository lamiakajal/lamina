import Achievements from "@/components/Achievements";
import CreatureCard from "@/components/CreatureCard";
import DiveRail from "@/components/DiveRail";
import DiveLog from "@/components/DiveLog";
import GuidedDive from "@/components/GuidedDive";
import Finale from "@/components/Finale";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Hud from "@/components/Hud";
import Intro from "@/components/Intro";
import Milestones from "@/components/Milestones";
import PointerLayer from "@/components/PointerLayer";
import Preloader from "@/components/Preloader";
import Programme from "@/components/Programme";
import Quiz from "@/components/Quiz";
import SceneLoader from "@/components/SceneLoader";
import ScrollDriver from "@/components/ScrollDriver";
import SkipLink from "@/components/SkipLink";
import SpeciesIndex from "@/components/SpeciesIndex";
import Diver from "@/components/Diver";
import Submarine from "@/components/Submarine";
import Stats from "@/components/Stats";
import VideoLayers from "@/components/VideoLayers";
import ZoneSection from "@/components/ZoneSection";
import { ZONES } from "@/lib/zones";

export default function Home() {
  return (
    <>
      <SkipLink />
      <Preloader />
      <SceneLoader />
      <ScrollDriver />
      <PointerLayer />
      <VideoLayers />
      <Hud />
      <Milestones />
      <Submarine />
      <Diver />
      <Achievements />
      <GuidedDive />
      <CreatureCard />
      <DiveRail />
      <main id="top" tabIndex={-1} className="relative z-10 outline-none">
        <Hero />
        <Intro />
        <Stats />
        <div id="zones">
          {ZONES.map((zone, i) => (
            <ZoneSection key={zone.id} zone={zone} index={i} />
          ))}
        </div>
        <SpeciesIndex />
        <Quiz />
        <DiveLog />
        <Programme />
        <Finale />
        <Footer />
      </main>
    </>
  );
}
