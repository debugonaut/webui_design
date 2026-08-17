import { motion } from "framer-motion";
import SectionHead from "./SectionHead.jsx";
import { GRID_CARDS } from "../images.js";

const EASE = [0.22, 1, 0.36, 1];

export default function RevealGrid() {
  return (
    <section className="grid" id="sec-moments">
      <SectionHead
        num="07 — Still Moments"
        title={<>Moments that <em>settle</em> into view</>}
        sub="The banyan lawn, the water court, the buffer edge — the quiet details that make a destination."
      />
      <div className="grid-in">
        {GRID_CARDS.map((c, i) => {
          const offset = i % 2 === 1 ? 70 : 0;
          return (
            <motion.figure
              key={i}
              className="grid-card"
              initial={{ scale: 1.25, y: offset + 40, opacity: 0 }}
              whileInView={{ scale: 1, y: offset, opacity: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 1, ease: EASE }}
            >
              <img src={c.img} alt={c.cap} />
              <span className="cap">{c.cap}</span>
            </motion.figure>
          );
        })}
      </div>
    </section>
  );
}
