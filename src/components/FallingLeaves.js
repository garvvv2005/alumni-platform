const leaves = Array.from({ length: 15 }, (_, index) => ({
  left: `${(index * 37 + 7) % 100}%`,
  size: `${14 + ((index * 7) % 12)}px`,
  duration: `${19 + ((index * 5) % 13)}s`,
  delay: `-${(index * 4) % 23}s`,
  opacity: 0.38 + ((index % 4) * 0.1),
  swayA: `${(index % 2 === 0 ? 1 : -1) * (12 + ((index * 3) % 22))}px`,
  swayB: `${(index % 2 === 0 ? -1 : 1) * (10 + ((index * 5) % 18))}px`,
  swayC: `${(index % 2 === 0 ? 1 : -1) * (8 + ((index * 7) % 20))}px`,
}));

export default function FallingLeaves() {
  return (
    <div className="falling-leaves" aria-hidden="true">
      {leaves.map((leaf, index) => (
        <span
          key={index}
          className={`falling-leaf leaf-tone-${index % 5}`}
          style={{
            "--leaf-left": leaf.left,
            "--leaf-size": leaf.size,
            "--leaf-duration": leaf.duration,
            "--leaf-delay": leaf.delay,
            "--leaf-opacity": leaf.opacity,
            "--leaf-sway-a": leaf.swayA,
            "--leaf-sway-b": leaf.swayB,
            "--leaf-sway-c": leaf.swayC,
          }}
        >
          <svg viewBox="0 0 32 32" focusable="false">
            <path d="M5 22C6 11 14 4 27 4c1 12-6 22-18 23L5 22Z" fill="currentColor" />
            <path d="M7 26c5-6 10-11 18-18" fill="none" stroke="rgba(255,255,255,.52)" strokeLinecap="round" strokeWidth="1" />
          </svg>
        </span>
      ))}
    </div>
  );
}
