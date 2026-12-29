"use client";

// The floating extras (the diver, the submarine, the guided dive, the animal card) are not needed
// to read the page, so their code loads after the page is up instead of before. Less script to
// run at the start means the text and buttons work sooner.
import dynamic from "next/dynamic";

export const Diver = dynamic(() => import("./Diver"), { ssr: false });
export const Submarine = dynamic(() => import("./Submarine"), { ssr: false });
export const GuidedDive = dynamic(() => import("./GuidedDive"), { ssr: false });
export const CreatureCard = dynamic(() => import("./CreatureCard"), { ssr: false });
export const SearchPalette = dynamic(() => import("./SearchPalette"), { ssr: false });
