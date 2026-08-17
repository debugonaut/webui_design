import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import SectionHead from "./SectionHead.jsx";
import { DESTINATIONS } from "../data.js";

/* 02 — Cinematic Zoom — the three destinations selling today,
   each image breathing at its own rate for depth. */

const CARDS = [
  { img: DESTINATIONS[0].image, name: DESTINATIONS[0].name, place: DESTINATIONS[0].place, cls: "a", zoom: [1, 1.5] },
  { img: DESTINATIONS[1].image, name: DESTINATIONS[1].name, place: DESTINATIONS[1].place, cls: "b", zoom: [1, 1.22] },
  { img: DESTINATIONS[2].image, name: DESTINATIONS[2].name, place: DESTINATIONS[2].place, cls: "c", zoom: [1.1, 1.6] },
];

function ZoomCard({ card, progress }) {
  const scale = useTransform(progress, [0, 1], card.zoom);
  return (
    <motion.figure className={"zoom-card " + card.cls} style={{ scale }}>
      <img src={card.img} alt={`${card.name} · ${card.place}`} />
      <span className="cap cap--stack">
        <span>{card.name}</span>
        <span>{card.place}</span>
      </span>
    </motion.figure>
  );
}

export default function ZoomStrip() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });

  return (
    <section className="zoom" id="sec-selling" ref={ref}>
      <SectionHead
        num="02 — Now Selling"
        title={<>Three destinations, <em>open now</em></>}
        sub="A hill-facing resort in the Pench corridor, a valley held for weddings, and a forest at the edge of a tiger corridor."
      />
      <div className="zoom-track">
        {CARDS.map((c, i) => (
          <ZoomCard key={i} card={c} progress={scrollYProgress} />
        ))}
      </div>
    </section>
  );
}
