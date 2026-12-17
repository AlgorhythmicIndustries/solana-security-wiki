// A static mesh of phase-shifted signal traces. Reuse it across filter changes.
const traces = Array.from({ length: 46 }, (_, i) => {
  const t = i / 45;
  const points = Array.from({ length: 101 }, (_, j) => {
    const x = j * 4;
    const peak = (center: number, width: number) =>
      Math.exp(-(((x - center) / width) ** 2));
    const y =
      145 -
      100 * peak(230 + t * 105, 67) -
      48 * peak(390 - t * 140, 60) +
      38 * t +
      16 * Math.sin(x / 36 + t * 6) -
      16 * peak(80, 50);
    return `${x},${y.toFixed(1)}`;
  });
  return <polyline key={i} opacity={1 - t * 0.75} points={points.join(" ")} />;
});

export function SignalWave() {
  return (
    <svg className="signal-wave" viewBox="0 0 400 200" aria-hidden="true">
      <defs>
        <linearGradient id="signal" x1="0" y1="0.6" x2="1" y2="0.3">
          <stop stopColor="var(--accent-dim)" stopOpacity="0" />
          <stop offset=".48" stopColor="var(--accent)" />
          <stop offset="1" stopColor="currentColor" />
        </linearGradient>
      </defs>
      <g stroke="url(#signal)" fill="none" strokeWidth=".85">
        {traces}
      </g>
    </svg>
  );
}
