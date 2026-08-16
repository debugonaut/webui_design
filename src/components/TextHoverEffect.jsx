import { useEffect, useId, useRef, useState } from "react";

/* TextHoverEffect — the signature effect of the 21st.dev "Hover Footer"
   component the user picked (by Md afsar mahmud). A huge wordmark that sits
   faint in the theme color; sweeping your cursor across it reveals the accent
   gradient inside a soft circle that follows the pointer. */

export default function TextHoverEffect({ text }) {
  const svgRef = useRef(null);
  const [bounds, setBounds] = useState({ width: 0, height: 0 });
  const [pos, setPos] = useState({ x: -999, y: -999 });
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const measure = () => {
      const r = svg.getBoundingClientRect();
      setBounds({ width: r.width, height: r.height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(svg);
    return () => ro.disconnect();
  }, []);

  const fontSize = bounds.width ? (bounds.width / Math.max(text.length, 1)) * 1.18 : 0;
  const r = fontSize * 0.72;

  return (
    <svg
      ref={svgRef}
      className="text-hover-effect"
      width="100%"
      height="100%"
      viewBox={`0 0 ${bounds.width} ${bounds.height}`}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
      }}
      onMouseLeave={() => setPos({ x: -999, y: -999 })}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`the-${uid}-grad`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="var(--accent)" />
          <stop offset="100%" stopColor="var(--accent-bright)" />
        </linearGradient>
        <mask id={`the-${uid}-mask`}>
          <rect width={bounds.width} height={bounds.height} fill="#000" />
          <circle cx={pos.x} cy={pos.y} r={r} fill="#fff" />
        </mask>
      </defs>
      <text
        x="50%"
        y="50%"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fill="var(--faint)"
        className="the-base"
      >
        {text}
      </text>
      <text
        x="50%"
        y="50%"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fill={`url(#the-${uid}-grad)`}
        mask={`url(#the-${uid}-mask)`}
        className="the-grad"
      >
        {text}
      </text>
    </svg>
  );
}
