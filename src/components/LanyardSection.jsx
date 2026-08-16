import { useEffect, useRef, useState } from "react";
import SectionHead from "./SectionHead.jsx";
import { IMAGES } from "../images.js";
import Lanyard from "./Lanyard/Lanyard.jsx";

export default function LanyardSection() {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  // Create the WebGL context only when the section is close to the viewport.
  // Safari/ANGLE drops GPU contexts that are created while the canvas is far
  // offscreen (the lanyard is the last section), leaving a blank stage — and
  // spinning up three.js + rapier at page load is wasted work anyway.
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: "600px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} className="lanyard-sec" id="sec-lanyard">
      <SectionHead
        num="08 — The Lanyard"
        title={<>A credential, <em>floating</em></>}
        sub="Grab the card, swing it, let it settle — a tiny 3D physics playground."
      />
      <div className="lanyard-stage">
        {inView ? (
          <Lanyard
            position={[0, 0, 34]}
            frontImage={IMAGES.grid1}
            backImage={IMAGES.deck3}
          />
        ) : (
          <div className="lanyard-pending" aria-hidden="true">
            <span className="lanyard-pending-ring" />
            <span className="lanyard-pending-text">3D playground loads on arrival</span>
          </div>
        )}
      </div>
    </section>
  );
}
