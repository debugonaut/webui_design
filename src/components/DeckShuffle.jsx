import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import SectionHead from "./SectionHead.jsx";
import { IMAGES, CAPTIONS } from "../images.js";

const CARDS = [
  { img: IMAGES.deck1, cap: CAPTIONS.deck1 },
  { img: IMAGES.deck2, cap: CAPTIONS.deck2 },
  { img: IMAGES.deck3, cap: CAPTIONS.deck3 },
  { img: IMAGES.deck4, cap: CAPTIONS.deck4 },
  { img: IMAGES.deck5, cap: CAPTIONS.deck5 },
];
const N = CARDS.length;
const MID = (N - 1) / 2;

function DeckCard({ card, index, progress }) {
  // Once the fan is dealt (progress ≥ 0.65) it stays dealt — the end state
  // holds the fanned keyframes instead of collapsing back to a stack.
  // Spacing 220 + tilt ±12°: the deal reads as a fan while every bottom-
  // centred caption stays clear of the neighbour card (tighter spacing or
  // steeper tilt swings a label under the next card and hides it).
  const dx = (index - MID) * 220;
  const x = useTransform(progress, [0, 0.45, 0.65, 1], [0, dx, dx, dx]);
  const rotate = useTransform(
    progress,
    [0, 0.45, 0.65, 1],
    [0, (index - MID) * 6, (index - MID) * 6, (index - MID) * 6]
  );
  const scale = useTransform(progress, [0, 0.45, 0.65, 1], [0.72, 1, 1, 1]);
  const y = useTransform(progress, [0, 0.45, 0.65, 1], [70, 0, 0, 0]);

  // Left→right z-order: each card's right neighbour sits on top, so the
  // bottom-left caption of every card stays uncovered (labels all readable).
  return (
    <motion.div
      className="deck-card"
      style={{ x, y, rotate, scale, zIndex: 10 + index }}
    >
      <img src={card.img} alt={card.cap} />
      <span className="cap">{card.cap}</span>
    </motion.div>
  );
}

export default function DeckShuffle() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  return (
    <section className="deck" id="sec-deck" ref={ref}>
      <SectionHead
        num="05 — The Deck"
        title={<>Five scenes, one <em>hand</em></>}
        sub="The cards deal themselves into a fan as you scroll — and stay dealt once they're out."
      />
      <div className="deck-pin">
        <div className="deck-stage">
          {CARDS.map((c, i) => (
            <DeckCard key={i} card={c} index={i} progress={scrollYProgress} />
          ))}
        </div>
      </div>
    </section>
  );
}
