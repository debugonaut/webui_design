import { useEffect, useState } from "react";
import { scrollToSection } from "../lenis.js";

const SECTIONS = [
  { id: "sec-philosophy", n: "01", label: "Philosophy" },
  { id: "sec-selling", n: "02", label: "Selling" },
  { id: "sec-investment", n: "03", label: "Investment" },
  { id: "sec-standard", n: "04", label: "Standard" },
  { id: "sec-collection", n: "05", label: "Collection" },
  { id: "sec-gallery", n: "06", label: "Gallery" },
  { id: "sec-moments", n: "07", label: "Moments" },
  { id: "sec-ownership", n: "08", label: "Ownership" },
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
