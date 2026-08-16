import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { IMAGES } from "../images.js";

export default function SceneSection() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });

  const yBack = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  const yFront = useTransform(scrollYProgress, [0, 1], ["16%", "-16%"]);
  const yText = useTransform(scrollYProgress, [0, 1], [110, -110]);

  return (
    <section className="scene" id="sec-scene" ref={ref}>
      <motion.div className="scene-img scene-back" style={{ y: yBack }}>
        <img src={IMAGES.sceneBack} alt="Rolling meadow fields" />
      </motion.div>
      <motion.div className="scene-img scene-front" style={{ y: yFront }}>
        <img src={IMAGES.sceneFront} alt="Sunset over open fields" />
      </motion.div>
      <motion.div className="scene-text" style={{ y: yText }}>
        <p className="eyebrow">03 — Layered Depth</p>
        <h2>
          Two horizons,
          <br />
          drifting <em>apart</em>
        </h2>
        <p>Background and foreground travel at different speeds, carving space between the layers.</p>
      </motion.div>
    </section>
  );
}
