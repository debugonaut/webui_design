import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import SectionHead from "./SectionHead.jsx";
import { IMAGES, CAPTIONS } from "../images.js";

/* 01 — Sticky Stack (alternating throws).
   One card is visible at a time. The first scroll band throws it cleanly
   out to the RIGHT, revealing the next card; the next band throws that one
   out to the LEFT, leaving the final card standing. */

// Decelerating "whip" ease ≈ cubic-bezier(0.22, 1, 0.36, 1). A plain
// function (not a bezier array) — useTransform's interpolate expects easing
// functions in this framer-motion version.
const THROW = (t) => 1 - Math.pow(1 - t, 4);

const CARDS = [
  { img: IMAGES.stack1, cap: CAPTIONS.stack1, dir: 1 },
  { img: IMAGES.stack2, cap: CAPTIONS.stack2, dir: -1 },
  { img: IMAGES.stack3, cap: CAPTIONS.stack3, dir: 0 },
];

function ThrownCard({ card, progress, index }) {
  const p = progress;
  const z = 30 - index * 10; // leaving card sits on top

  // Band 0 → 0.38: card 0 flies right. Band 0.44 → 0.72: card 1 flies left.
  const opts = card.dir === 0 ? undefined : { ease: THROW };
  const flyIn = index === 0 ? [0.02, 0.36] : [0.44, 0.72];
  const riseIn = index === 1 ? [0.06, 0.34] : index === 2 ? [0.46, 0.72] : null;

  const x = useTransform(
    p,
    card.dir === 0 ? [0, 1] : flyIn,
    card.dir === 0 ? [0, 0] : [0, card.dir * 1150],
    opts
  );
  const y = useTransform(
    p,
    card.dir === 0
      ? [0, 1]
      : riseIn
        ? [riseIn[0], riseIn[1], flyIn[0], flyIn[1]]
        : flyIn,
    card.dir === 0
      ? [0, 0]
      : riseIn
        ? [90, 0, 0, -80]
        : [0, -80],
    opts
  );
  const rotate = useTransform(
    p,
    card.dir === 0 ? [0, 1] : flyIn,
    card.dir === 0 ? [0, 0] : [0, card.dir * 16],
    opts
  );
  const scale = useTransform(
    p,
    card.dir === 0
      ? [0, 1]
      : riseIn
        ? [riseIn[0], riseIn[1], flyIn[1] - 0.12, flyIn[1]]
        : flyIn,
    card.dir === 0
      ? [1, 1]
      : riseIn
        ? [0.9, 1, 1, 0.86]
        : [1, 0.86],
    opts
  );
  // Opacity via a function transformer: array-range transforms on `opacity`
  // get routed through framer's WAAPI "accelerate" path, which some engines
  // (Safari/WebKit webviews) never advance — the card would stay fully
  // opaque forever. A plain function runs synchronously everywhere.
  const opacityRange =
    index === 0 ? [0.26, 0.36] : index === 1 ? [0.62, 0.72] : [0.46, 0.72];
  const opacity = useTransform(p, (v) => {
    const t = Math.min(
      1,
      Math.max(0, (v - opacityRange[0]) / (opacityRange[1] - opacityRange[0]))
    );
    return index === 2 ? t : 1 - t;
  });

  return (
    <motion.div
      className="stack-card"
      style={{ x, y, scale, rotate, opacity, zIndex: z }}
    >
      <img src={card.img} alt={card.cap} />
      <span className="cap">{card.cap}</span>
    </motion.div>
  );
}

export default function StackSection() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  return (
    <section className="stack" id="sec-stack" ref={ref}>
      <SectionHead
        num="01 — Sticky Stack"
        title={<>Cards that get <em>thrown</em> aside</>}
        sub="Each scroll throws the card cleanly off to the side — right, then left — until only the last one is left standing."
      />
      <div className="stack-sticky">
        <div className="stack-cards">
          {CARDS.map((c, i) => (
            <ThrownCard key={i} card={c} progress={scrollYProgress} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
