import { motion, useScroll, useTransform } from "framer-motion";
import { IMAGES } from "../images.js";

export default function Hero() {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 900], [0, 260]);
  const scale = useTransform(scrollY, [0, 900], [1, 1.14]);
  const fade = useTransform(scrollY, [0, 520], [1, 0]);

  return (
    <section className="hero">
      <motion.div className="hero-bg" style={{ y, scale }}>
        <img src={IMAGES.hero} alt="Mountain ridge at dawn" />
        <div className="hero-veil" />
      </motion.div>
      <motion.div className="hero-inner" style={{ opacity: fade }}>
        <p className="eyebrow">A parallax scroll experience</p>
        <h1>
          Travel
          <br />
          <em>Further</em>
        </h1>
        <p className="hero-sub">
          Mountains, forests and light — each layer moving at its own pace as you scroll.
        </p>
      </motion.div>
      <div className="hero-cue">
        Scroll<span className="line"></span>
      </div>
    </section>
  );
}
