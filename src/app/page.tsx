"use client";

import dynamic from "next/dynamic";
import { PreloaderGate } from "@/components/PreloaderGate";
import { NavAndToast } from "@/components/NavAndToast";
import { HeroSection } from "@/components/HeroSection";
import { StoryStages } from "@/components/StoryStages";
import { RangeSection } from "@/components/RangeSection";
import { SixPackBuilder } from "@/components/SixPackBuilder";
import { FooterSection } from "@/components/FooterSection";
import { ScrollDirector } from "@/components/ScrollDirector";

const KilnCanvas = dynamic(
  () => import("@/components/three/KilnCanvas").then((m) => m.KilnCanvas),
  { ssr: false }
);

export default function HomePage() {
  return (
    <main>
      <div className="film-grain" aria-hidden="true" />
      <PreloaderGate />
      <NavAndToast />
      <ScrollDirector />
      <KilnCanvas />

      <HeroSection />
      <StoryStages />
      <RangeSection />
      <SixPackBuilder />
      <FooterSection />
    </main>
  );
}
