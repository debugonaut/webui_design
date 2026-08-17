import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import SectionHead from "./SectionHead.jsx";
import { DESTINATIONS } from "../data.js";

const CARDS = DESTINATIONS.map((d) => ({
  img: d.image,
  num: d.num,
  name: d.name,
  place: d.place,
}));
const N = CARDS.length;
const MID = (N - 1) / 2;

function DeckCard({ card, index, progress }) {
  // Six destinations dealt into a fan; once dealt (progress ≥ 0.65) the fan
  // holds instead of collapsing back to a stack. Spacing 180 + tilt ±12.5°:
  // every bottom-centred caption stays clear of its neighbour.
  const dx = (index - MID) * 180;
  const x = useTransform(progress, [0, 0.45, 0.65, 1], [0, dx, dx, dx]);
  const rotate = useTransform(
    progress,
    [0, 0.45, 0.65, 1],
    [0, (index - MID) * 5, (index - MID) * 5, (index - MID) * 5]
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
      <img src={card.img} alt={`${card.num} · ${card.name} — ${card.place}`} />
      <span className="cap cap--stack">
        <span>{card.num} · {card.name}</span>
        <span>{card.place}</span>
      </span>
    </motion.div>
  );
}

export default function DeckShuffle() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  return (
    <section className="deck" id="sec-collection" ref={ref}>
      <SectionHead
        num="05 — The Collection"
        title={<>Six destinations, one <em>design language</em></>}
        sub="A resort, a wedding valley, a forest estate, working orchards, a wellness retreat and a senior commons. The seventh is being walked right now — owners hear about it before it is announced."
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
