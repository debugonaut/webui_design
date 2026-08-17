import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { IMAGES } from "../images.js";
import { STATS } from "../data.js";
import { scrollToSection } from "../lenis.js";

function CountUp({ target, suffix = "", duration = 1600 }) {
  const ref = useRef(null);
  const [val, setVal] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const t0 = performance.now();
          const tick = (t) => {
            const p = Math.min((t - t0) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            setVal(Math.round(target * eased));
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          io.disconnect();
        }
      },
      { threshold: 0.5 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [target, duration]);

  return (
    <span ref={ref}>
      {val}
      {suffix}
    </span>
  );
}

export default function SceneSection() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });

  const yBack = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  const yFront = useTransform(scrollYProgress, [0, 1], ["16%", "-16%"]);
  const yText = useTransform(scrollYProgress, [0, 1], [110, -110]);

  return (
    <section className="scene" id="sec-investment" ref={ref}>
      <motion.div className="scene-img scene-back" style={{ y: yBack }}>
        <img src={IMAGES.sceneBack} alt="Pench Corridor · The river bend" />
      </motion.div>
      <motion.div className="scene-img scene-front" style={{ y: yFront }}>
        <img src={IMAGES.sceneFront} alt="Celebration Valley · The banyan lawn" />
      </motion.div>
      <motion.div className="scene-text" style={{ y: yText }}>
        <p className="eyebrow">03 — The Investment Note</p>
        <h2>
          Land is the medium.
          <br />
          <em>Legacy</em> is the point.
        </h2>
        <p>
          Land in Central India has appreciated quietly for a decade while the
          attention went elsewhere. One note per launch — the numbers, the
          assumptions, and the honest arguments against buying today.
        </p>
        <div className="scene-stats">
          {STATS.map((s) => (
            <div className="scene-stat" key={s.label}>
              <p className="scene-stat-value">
                <CountUp target={s.value} suffix={s.suffix} />
              </p>
              <p className="scene-stat-label">{s.label}</p>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="scene-cta"
          onClick={() => scrollToSection("#sec-contact")}
        >
          Request the Investment Note
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M7 17 17 7M8 7h9v9" />
          </svg>
        </button>
      </motion.div>
    </section>
  );
}
