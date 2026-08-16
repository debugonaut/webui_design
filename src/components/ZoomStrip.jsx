import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import SectionHead from "./SectionHead.jsx";
import { IMAGES, CAPTIONS } from "../images.js";

const CARDS = [
  { img: IMAGES.zoom1, cap: CAPTIONS.zoom1, cls: "a", zoom: [1, 1.5] },
  { img: IMAGES.zoom2, cap: CAPTIONS.zoom2, cls: "b", zoom: [1, 1.22] },
  { img: IMAGES.zoom3, cap: CAPTIONS.zoom3, cls: "c", zoom: [1.1, 1.6] },
];

function ZoomCard({ card, progress }) {
  const scale = useTransform(progress, [0, 1], card.zoom);
  return (
    <motion.figure className={"zoom-card " + card.cls} style={{ scale }}>
      <img src={card.img} alt={card.cap} />
      <span className="cap">{card.cap}</span>
    </motion.figure>
  );
}

export default function ZoomStrip() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });

  return (
    <section className="zoom" id="sec-zoom" ref={ref}>
      <SectionHead
        num="02 — Cinematic Zoom"
        title={<>Every frame breathes at its <em>own speed</em></>}
        sub="Inspired by 21st.dev's Zoom Parallax — images scale at different rates for depth."
      />
      <div className="zoom-track">
        {CARDS.map((c, i) => (
          <ZoomCard key={i} card={c} progress={scrollYProgress} />
        ))}
      </div>
    </section>
  );
}
