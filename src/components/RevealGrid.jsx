import { motion } from "framer-motion";
import SectionHead from "./SectionHead.jsx";
import { IMAGES, CAPTIONS } from "../images.js";

const CARDS = [
  { img: IMAGES.grid1, cap: CAPTIONS.grid1 },
  { img: IMAGES.grid2, cap: CAPTIONS.grid2 },
  { img: IMAGES.grid3, cap: CAPTIONS.grid3 },
  { img: IMAGES.grid4, cap: CAPTIONS.grid4 },
];

const EASE = [0.22, 1, 0.36, 1];

export default function RevealGrid() {
  return (
    <section className="grid" id="sec-moments">
      <SectionHead
        num="07 — Still Moments"
        title={<>Scenes that <em>settle</em> into view</>}
        sub="Zoom-out reveals with spring physics, inspired by 21st.dev's Scroll Reveal Image."
      />
      <div className="grid-in">
        {CARDS.map((c, i) => {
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
