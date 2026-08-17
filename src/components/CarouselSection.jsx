import { useEffect, useRef, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import SectionHead from "./SectionHead.jsx";
import { GALLERY } from "../data.js";

const SLIDES = GALLERY.map((g) => ({ img: g.image, cap: g.caption }));

export default function CarouselSection() {
  const sectionRef = useRef(null);
  const lastIdx = useRef(-1);
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "center",
    skipSnaps: false,
    loop: false,
    duration: 55, // slower glide between slides (default 25)
  });
  const [active, setActive] = useState(0);

  // Vertical scroll advances the carousel one slide per step.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const idx = Math.min(
      SLIDES.length - 1,
      Math.max(0, Math.round(v * (SLIDES.length - 1)))
    );
    if (idx !== lastIdx.current) {
      lastIdx.current = idx;
      emblaApi?.scrollTo(idx);
    }
  });

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setActive(emblaApi.selectedScrollSnap());
    emblaApi.on("select", onSelect);
    onSelect();
    return () => emblaApi.off("select", onSelect);
  }, [emblaApi]);

  return (
    <section className="carousel" id="sec-gallery" ref={sectionRef}>
      <SectionHead
        num="06 — The Gallery"
        title={<>Ordinary mornings at <em>extraordinary</em> addresses</>}
        sub="A long, slow scroll — places you visit before you buy into them, and keep visiting long after."
      />
      <div className="carousel-pin">
        <div className="carousel-viewport" ref={emblaRef}>
          <div className="carousel-container">
            {SLIDES.map((s, i) => (
              <div
                key={i}
                className={"c-slide" + (active === i ? " is-active" : "")}
              >
                <figure>
                  <img src={s.img} alt={s.cap} />
                  <span className="cap">{s.cap}</span>
                </figure>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
