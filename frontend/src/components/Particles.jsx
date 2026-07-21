import "./Particles.css";

const PARTICLES = [
  { size: 8,  left: "5%",  color: "rgba(244,171,210,0.7)", dur: 12, delay: 0,   shape: "circle" },
  { size: 5,  left: "12%", color: "rgba(216,180,254,0.6)", dur: 15, delay: 2,   shape: "star" },
  { size: 10, left: "22%", color: "rgba(251,207,232,0.6)", dur: 10, delay: 4,   shape: "circle" },
  { size: 6,  left: "33%", color: "rgba(244,171,210,0.8)", dur: 18, delay: 1,   shape: "circle" },
  { size: 8,  left: "44%", color: "rgba(196,181,253,0.6)", dur: 13, delay: 3,   shape: "star" },
  { size: 4,  left: "55%", color: "rgba(249,168,212,0.7)", dur: 16, delay: 5,   shape: "circle" },
  { size: 7,  left: "63%", color: "rgba(216,180,254,0.7)", dur: 11, delay: 0.5, shape: "star" },
  { size: 9,  left: "74%", color: "rgba(244,171,210,0.6)", dur: 14, delay: 2.5, shape: "circle" },
  { size: 5,  left: "84%", color: "rgba(251,207,232,0.8)", dur: 17, delay: 1.5, shape: "circle" },
  { size: 6,  left: "93%", color: "rgba(196,181,253,0.7)", dur: 12, delay: 3.5, shape: "star" },
  { size: 7,  left: "18%", color: "rgba(249,168,212,0.5)", dur: 19, delay: 6,   shape: "circle" },
  { size: 4,  left: "70%", color: "rgba(244,171,210,0.6)", dur: 14, delay: 7,   shape: "star" },
];

export default function Particles() {
  return (
    <div className="particles" aria-hidden="true">
      {PARTICLES.map((p, i) => (
        <div
          key={i}
          className={`particle particle--${p.shape}`}
          style={{
            width: p.size,
            height: p.size,
            left: p.left,
            background: p.shape === "circle" ? p.color : "transparent",
            animationDuration: `${p.dur}s`,
            animationDelay: `${p.delay}s`,
            color: p.color,
          }}
        />
      ))}
    </div>
  );
}
