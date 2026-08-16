import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useAnimationFrame,
  useMotionValue,
  useSpring,
} from "framer-motion";
import SectionHead from "./SectionHead.jsx";
import { IMAGES } from "../images.js";
import { startScroll, stopScroll } from "../lenis.js";

/* Field Notes — Apple-style expandable cards.
   Each tile is a 3D-tilting card (perspective + spring rotateX/rotateY with a
   pointer-tracking glare). Clicking one morphs it (shared layoutId) into a
   centered detail panel — siblings recede, content staggers in — and the panel
   holds a click-to-flip 3D photo card that zooms 10% on hover (pure CSS 3D, no WebGL). */

const NOTES = [
  {
    id: "alpine",
    n: "01",
    title: "Alpine",
    tagline: "Above the treeline",
    img: IMAGES.fnAlpine,
    img2: IMAGES.deck5,
    body: "The route begins in blue hour — switchbacks under bare rock, snowfields catching the first light. By noon you're above the clouds, measuring the day in ridgelines.",
    stats: [
      ["Routes", "48"],
      ["Ascent", "12,400 m"],
      ["Days", "21"],
    ],
  },
  {
    id: "coast",
    n: "02",
    title: "Coast",
    tagline: "Salt & stone",
    img: IMAGES.fnCoast,
    img2: IMAGES.grid4,
    body: "Cliffs meet tide pools where the wind never settles. The light moves fast here — one frame of gold, the next of slate — so the camera lives in the hand, not the bag.",
    stats: [
      ["Kilometres", "310"],
      ["Lighthouses", "9"],
      ["Sunsets", "17"],
    ],
  },
  {
    id: "forest",
    n: "03",
    title: "Forest",
    tagline: "Old growth",
    img: IMAGES.fnForest,
    img2: IMAGES.story2,
    body: "A canopy that filters the sun to a green half-light. The stillness does the work — every photograph here is just a record of the quiet that already existed.",
    stats: [
      ["Trails", "26"],
      ["Oldest tree", "480 yrs"],
      ["Moss", "Always"],
    ],
  },
  {
    id: "desert",
    n: "04",
    title: "Desert",
    tagline: "Quiet dunes",
    img: IMAGES.fnDesert,
    img2: IMAGES.deck2,
    body: "No landmarks, only directions. The dunes reshape themselves overnight, so the same walk is never twice the same photograph — which is exactly the point of returning.",
    stats: [
      ["Sand", "40 km"],
      ["Stars", "2,800"],
      ["Silence", "100%"],
    ],
  },
];

function useEscapeKey(active, onClose) {
  useEffect(() => {
    if (!active) return;
    const onKey = (ev) => {
      if (ev.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [active, onClose]);
}

/* ---------- the 3D-tilting grid tile ---------- */

function NoteTile({ note, isOpen, onOpen }) {
  const rotateX = useSpring(0, { stiffness: 260, damping: 22 });
  const rotateY = useSpring(0, { stiffness: 260, damping: 22 });
  const glareRef = useRef(null);

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rotateX.set(-py * 10);
    rotateY.set(px * 12);
    if (glareRef.current) {
      glareRef.current.style.background = `radial-gradient(380px circle at ${
        (px + 0.5) * 100
      }% ${(py + 0.5) * 100}%, rgba(255,255,255,0.16), transparent 55%)`;
    }
  };

  const handleLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
    if (glareRef.current) {
      glareRef.current.style.background =
        "radial-gradient(380px circle at 50% 30%, rgba(255,255,255,0.10), transparent 55%)";
    }
  };

  const handleKeyDown = (ev) => {
    if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      onOpen();
    }
  };

  return (
    <motion.div
      layoutId={`fn-card-${note.id}`}
      className={"fn-tile" + (isOpen ? " is-open" : "")}
      role="button"
      tabIndex={0}
      aria-haspopup="dialog"
      aria-expanded={isOpen}
      onClick={onOpen}
      onKeyDown={handleKeyDown}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{ perspective: 1200 }}
    >
      <motion.div className="fn-tile-in" style={{ rotateX, rotateY }}>
        <img src={note.img} alt={note.title} loading="lazy" />
        <div className="fn-tile-veil" />
        <div className="fn-tile-meta">
          <span className="fn-edition">Edition {note.n}</span>
          <h3>{note.title}</h3>
          <p>{note.tagline}</p>
        </div>
        <div className="fn-plus" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </div>
        <div className="fn-glare" ref={glareRef} />
      </motion.div>
    </motion.div>
  );
}

/* ---------- click-to-flip 3D photo card ---------- */

function SpinCard({ front, back }) {
  const rotateY = useMotionValue(0);
  const springY = useSpring(rotateY, { stiffness: 90, damping: 16 });
  const face = useRef(0); // 0 = front, 180 = back

  // Gentle idle sway around whichever face is showing.
  useAnimationFrame((t) => {
    const target = face.current + Math.sin(t * 0.0004) * 10;
    const cur = rotateY.get();
    rotateY.set(cur + (target - cur) * 0.04);
  });

  const flip = () => {
    face.current = face.current === 0 ? 180 : 0;
    rotateY.set(face.current);
  };

  return (
    <div className="spin-wrap" style={{ perspective: 1400 }}>
      <motion.button
        type="button"
        className="spin"
        style={{ rotateY: springY, transformStyle: "preserve-3d" }}
        whileHover={{ scale: 1.1 }}
        onClick={flip}
        aria-label="Click to flip the photo card"
      >
        <div className="spin-face spin-front">
          <img src={front} alt="" draggable="false" />
        </div>
        <div className="spin-face spin-back">
          <img src={back} alt="" draggable="false" />
        </div>
      </motion.button>
    </div>
  );
}

/* ---------- the expanded detail panel (portal overlay) ---------- */

function NoteOverlay({ note, onClose }) {
  const [mounted, setMounted] = useState(false);
  useEscapeKey(!!note, onClose);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence initial={false}>
      {note && (
        <MotionConfig transition={{ type: "spring", stiffness: 260, damping: 28 }}>
          <motion.div
            key={`fn-backdrop-${note.id}`}
            className="fn-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
          />
          <div
            key={`fn-center-${note.id}`}
            className="fn-center"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) onClose();
            }}
          >
            <motion.div
              layoutId={`fn-card-${note.id}`}
              className="fn-panel"
              data-lenis-prevent-wheel
              role="dialog"
              aria-modal="true"
              aria-label={note.title}
            >
              <div className="fn-panel-in">
                <div className="fn-panel-hero">
                  <img src={note.img} alt={note.title} />
                  <div className="fn-panel-hero-veil" />
                  <div className="fn-panel-hero-meta">
                    <span className="fn-edition">Edition {note.n}</span>
                    <h3>{note.title}</h3>
                    <p>{note.tagline}</p>
                  </div>
                </div>

                <div className="fn-panel-body">
                  <div className="fn-panel-text">
                    <p className="fn-body">{note.body}</p>
                    <div className="fn-stats">
                      {note.stats.map(([label, value]) => (
                        <div className="fn-stat" key={label}>
                          <span className="fn-stat-value">{value}</span>
                          <span className="fn-stat-label">{label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="fn-panel-visual">
                    <span className="fn-hint">click to flip</span>
                    <SpinCard front={note.img} back={note.img2} />
                  </div>
                </div>
              </div>

              <motion.button
                className="fn-close"
                type="button"
                aria-label="Close"
                onClick={onClose}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ delay: 0.25 }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </motion.button>
            </motion.div>
          </div>
        </MotionConfig>
      )}
    </AnimatePresence>,
    document.body
  );
}

/* ---------- the section ---------- */

export default function FieldNotes() {
  const [openId, setOpenId] = useState(null);
  const openNote = NOTES.find((n) => n.id === openId) || null;

  // Lock scroll while a note is open. Lenis stop() + overflow:hidden cover
  // desktop; touch-action:none is the iOS Safari scroll-lock (it ignores
  // overflow:hidden for body-level scroll).
  useEffect(() => {
    if (!openId) return;
    stopScroll();
    document.body.style.overflow = "hidden";
    document.body.style.touchAction = "none";
    return () => {
      startScroll();
      document.body.style.overflow = "";
      document.body.style.touchAction = "";
    };
  }, [openId]);

  return (
    <section className="fn-sec" id="sec-notes">
      <SectionHead
        num="09 — Field Notes"
        title={<>Four editions, one <em>camera bag</em></>}
        sub="Tilt the cards. Open one — it becomes the story. Hover the photo to zoom in, click it to see the other side."
      />
      <div className={"fn-grid" + (openId ? " is-locked" : "")}>
        {NOTES.map((note) => (
          <NoteTile
            key={note.id}
            note={note}
            isOpen={openId === note.id}
            onOpen={() => setOpenId(note.id)}
          />
        ))}
      </div>
      <NoteOverlay note={openNote} onClose={() => setOpenId(null)} />
    </section>
  );
}
