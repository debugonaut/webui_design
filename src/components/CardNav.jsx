import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { scrollToSection } from "../lenis.js";
import ThemeToggle from "./ThemeToggle.jsx";

/* CardNav — a port of the React Bits "CardNav" (reactbits.dev/components/card-nav),
   rebuilt on framer-motion instead of GSAP to match this project's stack.
   A floating pill nav: hamburger on the left, theme toggle + CTA on the right.
   Opening it expands the pill and deals out three colored cards whose links
   Lenis-scroll to the page's chapters. */

const ease = [0.22, 1, 0.36, 1]; // close to the original power3.out

const NAV_CARDS = [
  {
    label: "Philosophy",
    links: [
      { label: "The Philosophy", target: "#sec-philosophy" },
      { label: "The Standard", target: "#sec-standard" },
      { label: "Ownership", target: "#sec-ownership" },
    ],
  },
  {
    label: "Collection",
    links: [
      { label: "Now Selling", target: "#sec-selling" },
      { label: "The Collection", target: "#sec-collection" },
      { label: "Gallery", target: "#sec-gallery" },
      { label: "Moments", target: "#sec-moments" },
    ],
  },
  {
    label: "Investment",
    links: [
      { label: "The Investment Note", target: "#sec-investment" },
      { label: "Owner Registry", target: "#sec-contact" },
    ],
  },
];

export default function CardNav() {
  const [expanded, setExpanded] = useState(false); // drives height + card animation
  const [visible, setVisible] = useState(false); // keeps content mounted during the close animation
  const hideTimer = useRef(null);

  const setClosed = () => {
    setExpanded(false);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setVisible(false), 420);
  };

  const toggle = () => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    if (expanded) {
      setClosed();
    } else {
      setVisible(true);
      setExpanded(true);
    }
  };

  const go = (target) => {
    setClosed();
    scrollToSection(target);
  };

  // clear the hide timer only on unmount (not on every expanded change)
  useEffect(() => () => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
  }, []);

  return (
    <div className="card-nav-container">
      <motion.nav
        className={`card-nav${visible ? " open" : ""}`}
        initial={false}
        animate={{ height: expanded ? "auto" : 60 }}
        transition={{ duration: 0.4, ease }}
        aria-label="Site"
      >
        <div className="card-nav-top">
          <div
            className={`hamburger-menu${expanded ? " open" : ""}`}
            role="button"
            tabIndex={0}
            aria-label={expanded ? "Close menu" : "Open menu"}
            aria-expanded={expanded}
            onClick={toggle}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                toggle();
              }
            }}
          >
            <div className="hamburger-line" />
            <div className="hamburger-line" />
          </div>

          <div className="card-nav-actions">
            <ThemeToggle />
            <button
              type="button"
              className="card-nav-cta-button"
              onClick={() => go("#sec-contact")}
            >
              Site Visit
            </button>
          </div>
        </div>

        <div className="card-nav-content" aria-hidden={!visible}>
          {NAV_CARDS.map((card, i) => (
            <motion.div
              key={card.label}
              className={`nav-card c-${card.label.toLowerCase()}`}
              initial={{ y: 50, opacity: 0 }}
              animate={expanded ? { y: 0, opacity: 1 } : { y: 50, opacity: 0 }}
              transition={{
                delay: expanded ? 0.12 + i * 0.08 : 0,
                duration: 0.4,
                ease,
              }}
            >
              <div className="nav-card-label">{card.label}</div>
              <div className="nav-card-links">
                {card.links.map((lnk) => (
                  <button
                    key={lnk.label}
                    type="button"
                    className="nav-card-link"
                    onClick={() => go(lnk.target)}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M7 17 17 7M8 7h9v9" />
                    </svg>
                    {lnk.label}
                  </button>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.nav>
    </div>
  );
}
