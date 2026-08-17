import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import SectionHead from "./SectionHead.jsx";
import { scrollToSection } from "../lenis.js";
import { COMMITMENTS } from "../data.js";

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
    <section className="story" id="sec-standard">
      <SectionHead
        num="04 — The Aaroha Standard"
        title={<>What we hold constant across every <em>destination</em></>}
        sub="Five commitments that apply on a Tuesday just as much as the day you first visited — each chapter opens as it crosses the centre of your screen."
      />
      <div className="story-list">
        {COMMITMENTS.map((it, i) => {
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
                  scrollToSection("#sec-standard");
                }}
              >
                <span className="story-n">{it.num}</span>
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
                        <img src={it.image} alt={it.title} />
                        <span className="story-fig-n">{it.num} / V</span>
                      </motion.figure>
                      <div className="story-text">
                        <p>{it.description}</p>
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
