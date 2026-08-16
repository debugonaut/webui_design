import { useRef, useState } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { scrollToTop } from "../lenis.js";
import ThemeToggle from "./ThemeToggle.jsx";
import TextHoverEffect from "./TextHoverEffect.jsx";

/* Footer — matches the site's design language: a sleek two-column contact
   form (floating-label underline inputs, magnetic send button, success
   state), the infinite marquee ticker, the hover-fill wordmark, and a
   back-to-top control. */

const ease = [0.22, 1, 0.36, 1];

const MARQUEE = ["Say hello", "Let's wander", "New chapters", "Good light", "Off the map"];

function Magnetic({ children }) {
  const x = useSpring(0, { stiffness: 180, damping: 16 });
  const y = useSpring(0, { stiffness: 180, damping: 16 });
  const ref = useRef(null);

  return (
    <motion.div
      ref={ref}
      className="magnetic"
      style={{ x, y }}
      onPointerMove={(e) => {
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * 0.4);
        y.set((e.clientY - (r.top + r.height / 2)) * 0.4);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

function ContactForm() {
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <motion.div
        className="contact-sent"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease }}
      >
        <span className="contact-sent-icon" aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </span>
        <h3>Message sent</h3>
        <p>Thanks for reaching out — I'll get back to you soon.</p>
        <button
          type="button"
          className="contact-again"
          onClick={() => setSent(false)}
        >
          Send another
        </button>
      </motion.div>
    );
  }

  return (
    <form
      className="contact-form"
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
    >
      <div className="contact-field">
        <input id="cf-name" name="name" type="text" required placeholder=" " />
        <label htmlFor="cf-name">Your name</label>
      </div>
      <div className="contact-field">
        <input id="cf-email" name="email" type="email" required placeholder=" " />
        <label htmlFor="cf-email">Email address</label>
      </div>
      <div className="contact-field">
        <textarea id="cf-msg" name="message" rows={4} required placeholder=" " />
        <label htmlFor="cf-msg">Tell me about your project</label>
      </div>
      <div className="contact-submit-row">
        <Magnetic>
          <button type="submit" className="contact-send">
            Send it
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M7 17 17 7M8 7h9v9" />
            </svg>
          </button>
        </Magnetic>
      </div>
    </form>
  );
}

export default function Footer() {
  const ref = useRef(null);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const skew = useSpring(
    useTransform(velocity, [-2500, 2500], [-4, 4]),
    { stiffness: 160, damping: 28 }
  );

  // gentle parallax lift on the big headline as the footer scrolls through
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const lift = useTransform(scrollYProgress, [0, 1], [70, -70]);

  const half = MARQUEE.map((t, i) => (
    <span key={i} className="marquee-item">
      {t} <i>✦</i>
    </span>
  ));

  return (
    <footer id="sec-footer" ref={ref}>
      <div className="footer-glow" aria-hidden="true" />
      <div className="footer-parallax" style={{ y: lift }}>
        <div className="contact">
          <div className="contact-intro">
            <motion.p className="eyebrow" style={{ skewX: skew }}>
              Say hello
            </motion.p>
            <motion.h2
              style={{ skewX: skew }}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.7, ease }}
            >
              Tell me your <em>story</em>
            </motion.h2>
            <p className="contact-sub">
              Open to collaborations, travel stories and good light. Drop a
              line — I read everything.
            </p>
            <a className="contact-mail" href="mailto:hello@example.com">
              hello@example.com
              <span className="arr">↗</span>
            </a>
            <div className="contact-socials">
              {["Instagram", "X", "LinkedIn", "GitHub"].map((s) => (
                <a key={s} href="#" className="footer-social">
                  {s} <span className="arr">↗</span>
                </a>
              ))}
            </div>
          </div>
          <motion.div
            className="contact-panel"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.8, ease, delay: 0.1 }}
          >
            <ContactForm />
          </motion.div>
        </div>
      </div>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          <div className="marquee-half">{half}</div>
          <div className="marquee-half">{half}</div>
        </div>
      </div>

      {/* the hover-footer signature: the wordmark fills as your cursor sweeps it */}
      <div className="footer-word">
        <TextHoverEffect text="FURTHER" />
      </div>

      <div className="footer-bottom">
        <p className="footer-copy">© 2026 — built with React, Framer Motion &amp; Lenis</p>
        <div className="footer-controls">
          <ThemeToggle />
          <button
            type="button"
            className="footer-top"
            onClick={scrollToTop}
            aria-label="Back to top"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 19V5M5 12l7-7 7 7" />
            </svg>
          </button>
        </div>
      </div>
    </footer>
  );
}
