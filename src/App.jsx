import { lazy, Suspense, useEffect } from "react";
import Lenis from "lenis";
import { MotionConfig } from "framer-motion";
import Hero from "./components/Hero.jsx";
import StackSection from "./components/StackSection.jsx";
import ZoomStrip from "./components/ZoomStrip.jsx";
import SceneSection from "./components/SceneSection.jsx";
import ScrollAccordion from "./components/ScrollAccordion.jsx";
import DeckShuffle from "./components/DeckShuffle.jsx";
import CarouselSection from "./components/CarouselSection.jsx";
import RevealGrid from "./components/RevealGrid.jsx";
import FieldNotes from "./components/FieldNotes.jsx";
import Footer from "./components/Footer.jsx";
import ProgressBar from "./components/ProgressBar.jsx";
import SectionIndex from "./components/SectionIndex.jsx";
import CardNav from "./components/CardNav.jsx";
import { setLenis } from "./lenis.js";

// The 3D lanyard pulls in three.js — load it on demand so the main bundle
// stays lean.
const LanyardSection = lazy(() => import("./components/LanyardSection.jsx"));

export default function App() {
  useEffect(() => {
    // Buttery smooth scroll (Webflow-style). Skip for reduced-motion users.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({ lerp: 0.09 });
    setLenis(lenis);
    let rafId;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <CardNav />
      <ProgressBar />
      <SectionIndex />
      <main>
        <Hero />
        <StackSection />
        <ZoomStrip />
        <SceneSection />
        <ScrollAccordion />
        <DeckShuffle />
        <CarouselSection />
        <RevealGrid />
        <Suspense fallback={null}>
          <LanyardSection />
        </Suspense>
        <FieldNotes />
        <Footer />
      </main>
    </MotionConfig>
  );
}
