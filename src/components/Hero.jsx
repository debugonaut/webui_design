import { motion, useScroll, useTransform } from "framer-motion";
import { IMAGES } from "../images.js";
import { scrollToSection } from "../lenis.js";

export default function Hero() {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 900], [0, 260]);
  const scale = useTransform(scrollY, [0, 900], [1, 1.14]);
  const fade = useTransform(scrollY, [0, 520], [1, 0]);

  return (
    <section className="hero" id="top">
      <motion.div className="hero-bg" style={{ y, scale }}>
        <img src={IMAGES.hero} alt="Aaroha — land that rises into legacy" />
        <div className="hero-veil" />
      </motion.div>
      <motion.div className="hero-inner" style={{ opacity: fade }}>
        <p className="eyebrow">ā·ro·ha — the ascent · Est. 2010</p>
        <h1>
          Land that rises
          <br />
          into <em>legacy</em>
        </h1>
        <p className="hero-sub">
          Seven destinations across Central India where hospitality, wellness and
          ownership are composed as one unhurried experience — held to a single
          standard, from the first walk of the land to the fiftieth year of living on it.
        </p>
        <button
          type="button"
          className="hero-cta"
          onClick={() => scrollToSection("#sec-collection")}
        >
          Explore the Collection
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M7 17 17 7M8 7h9v9" />
          </svg>
        </button>
      </motion.div>
      <div className="hero-cue">
        Scroll<span className="line"></span>
      </div>
    </section>
  );
}
