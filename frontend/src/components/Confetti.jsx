import { useEffect, useRef } from "react";
import "./Confetti.css";

const COLORS = ["#e879a4","#a855f7","#f9a8d4","#c084fc","#fbcfe8","#ddd6fe","#f0abfc"];

function randomBetween(a, b) { return a + Math.random() * (b - a); }

export default function Confetti({ active }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!active || !containerRef.current) return;
    const container = containerRef.current;
    const pieces = [];

    for (let i = 0; i < 60; i++) {
      const el = document.createElement("div");
      el.className = "confetti-piece";
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      const size = randomBetween(6, 12);
      const isCircle = Math.random() > 0.5;
      Object.assign(el.style, {
        background: color,
        width: `${size}px`,
        height: isCircle ? `${size}px` : `${size * 0.4}px`,
        borderRadius: isCircle ? "50%" : "2px",
        left: `${randomBetween(10, 90)}%`,
        animationDuration: `${randomBetween(0.8, 1.5)}s`,
        animationDelay: `${randomBetween(0, 0.4)}s`,
        transform: `rotate(${randomBetween(0, 360)}deg)`,
      });
      container.appendChild(el);
      pieces.push(el);
    }

    const timer = setTimeout(() => {
      pieces.forEach((p) => p.remove());
    }, 2000);

    return () => {
      clearTimeout(timer);
      pieces.forEach((p) => p.remove());
    };
  }, [active]);

  return <div ref={containerRef} className="confetti-container" aria-hidden="true" />;
}
