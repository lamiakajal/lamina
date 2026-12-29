import Safe from "@/components/Safe";
import { CreatureCard, Diver, GuidedDive, SearchPalette, Submarine } from "@/components/Overlays";
import Achievements from "@/components/Achievements";
import Leaderboard from "@/components/Leaderboard";
import MissionTracker from "@/components/MissionTracker";
import DailyOcean from "@/components/DailyOcean";
import DiveRail from "@/components/DiveRail";
import DiveLog from "@/components/DiveLog";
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
import DepthGrade from "@/components/DepthGrade";
import Stats from "@/components/Stats";
import VideoLayers from "@/components/VideoLayers";
import ZoneBanner from "@/components/ZoneBanner";
import ZoneSection from "@/components/ZoneSection";
import { ZONES } from "@/lib/zones";

export default function Home() {
  return (
    <>
      <SkipLink />
      <Preloader />
      <Safe where="scene">
        <SceneLoader />
      </Safe>
      <Safe where="depth">
        <DepthGrade />
      </Safe>
      <ScrollDriver />
      <PointerLayer />
      <Safe where="videos">
        <VideoLayers />
      </Safe>
      <Hud />
      <Milestones />
      <Safe where="zone-banner">
        <ZoneBanner />
      </Safe>
      <Safe where="submarine">
        <Submarine />
      </Safe>
      <Safe where="diver">
        <Diver />
      </Safe>
      <Achievements />
      <MissionTracker />
      <Safe where="tour">
        <GuidedDive />
      </Safe>
      <Safe where="card">
        <CreatureCard />
      </Safe>
      <SearchPalette />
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
        <DailyOcean />
        <SpeciesIndex />
        <Quiz />
        <DiveLog />
        <Leaderboard />
        <Programme />
        <Finale />
        <Footer />
      </main>
    </>
  );
}
