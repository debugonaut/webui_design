import { useEffect, useState } from "react";
import { scrollToSection } from "../lenis.js";

const SECTIONS = [
  { id: "sec-stack", n: "01", label: "Stack" },
  { id: "sec-zoom", n: "02", label: "Zoom" },
  { id: "sec-scene", n: "03", label: "Depth" },
  { id: "sec-story", n: "04", label: "Story" },
  { id: "sec-deck", n: "05", label: "Deck" },
  { id: "sec-horizontal", n: "06", label: "Carousel" },
  { id: "sec-moments", n: "07", label: "Moments" },
  { id: "sec-lanyard", n: "08", label: "Lanyard" },
  { id: "sec-notes", n: "09", label: "Notes" },
];

export default function SectionIndex() {
  const [activeId, setActiveId] = useState("");

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActiveId(e.target.id);
        });
      },
      { threshold: 0.4 }
    );
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  return (
    <nav className="sec-index" aria-label="Sections">
      {SECTIONS.map((s) => (
        <button
          key={s.id}
          type="button"
          className={"sec-index-item" + (activeId === s.id ? " is-active" : "")}
          onClick={() => scrollToSection("#" + s.id)}
        >
          <span className="sec-index-n">{s.n}</span>
          <span className="sec-index-label">{s.label}</span>
        </button>
      ))}
    </nav>
  );
}
