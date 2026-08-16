import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import SectionHead from "./SectionHead.jsx";
import { scrollToSection } from "../lenis.js";
import { IMAGES } from "../images.js";

const ITEMS = [
  {
    n: "01",
    title: "The Spark",
    img: IMAGES.story1,
    body: "It begins with a single idea — a photo, a place, a reason to move. Everything that follows is a response to that first impulse.",
  },
  {
    n: "02",
    title: "The Journey",
    img: IMAGES.story2,
    body: "Hours become days. The road turns, the weather changes the light, and every frame is a negotiation with the moment.",
  },
  {
    n: "03",
    title: "The Arrival",
    img: IMAGES.story3,
    body: "You reach the place you were chasing, only to find it was never the destination — it was the way the light moved the whole way there.",
  },
];

export default function ScrollAccordion() {
  const [active, setActive] = useState(0);
  const itemRefs = useRef([]);

  // Auto-open the item whose header crosses the viewport's middle band.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setActive(Number(e.target.dataset.index));
          }
        });
      },
      { rootMargin: "-45% 0px -45% 0px" }
    );
    itemRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section className="story" id="sec-story">
      <SectionHead
        num="04 — The Story"
        title={<>A tale told in <em>expanding</em> chapters</>}
        sub="Each chapter opens as it crosses the center of your screen — keep scrolling."
      />
      <div className="story-list">
        {ITEMS.map((it, i) => {
          const open = active === i;
          return (
            <div
              key={i}
              className={"story-item" + (open ? " is-open" : "")}
              ref={(el) => { itemRefs.current[i] = el; }}
              data-index={i}
            >
              <button
                type="button"
                className="story-head"
                aria-expanded={open}
                onClick={() => {
                  setActive(i);
                  scrollToSection("#sec-story");
                }}
              >
                <span className="story-n">{it.n}</span>
                <span className="story-t">{it.title}</span>
                <span className="story-plus" aria-hidden="true">+</span>
              </button>
              <AnimatePresence initial={false}>
                {open && (
                  <motion.div
                    className="story-body"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div className="story-inner">
                      <motion.figure
                        className="story-fig"
                        initial={{ scale: 1.08, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 1.02, opacity: 0 }}
                        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <img src={it.img} alt={it.title} />
                        <span className="story-fig-n">{it.n}</span>
                      </motion.figure>
                      <div className="story-text">
                        <p>{it.body}</p>
                        <span className="story-read">Keep reading <i>↓</i></span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
