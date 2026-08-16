import { motion, useScroll, useSpring, useTransform, useVelocity } from "framer-motion";

export default function SectionHead({ num, title, sub }) {
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const skew = useSpring(
    useTransform(velocity, [-2500, 2500], [-4, 4]),
    { stiffness: 160, damping: 28 }
  );

  return (
    <div className="sec-head">
      <motion.p className="eyebrow" style={{ skewX: skew }}>{num}</motion.p>
      <motion.h2 style={{ skewX: skew }}>{title}</motion.h2>
      {sub && <p>{sub}</p>}
    </div>
  );
}
