import type { ReactNode } from "react";

const inks = [
  ["#ff965f", "#492116"],
  ["#acedd5", "#075553"],
  ["#c9baff", "#39237d"],
  ["#9ccafb", "#163669"],
  ["#f8cf67", "#462d19"],
  ["#f6a5ac", "#742440"],
  ["#9ce1e6", "#104753"],
  ["#fcb685", "#672934"],
  ["#cee887", "#214c36"],
];

function repeat(count: number, draw: (i: number) => ReactNode) {
  return Array.from({ length: count }, (_, i) => draw(i));
}

// The covers are decorative. Recombine the original nine motifs with different inks.
const motifs = [
  <>
    <circle cx="142" cy="61" r="27" fill="currentColor" />
    {repeat(50, (i) => (
      <path
        key={i}
        transform={`rotate(${i * 7.2} 142 61)`}
        d={`M142 30V${i % 2 ? -44 : -14}`}
      />
    ))}
  </>,
  repeat(21, (i) => (
    <ellipse
      key={i}
      transform={`rotate(${-24 + i * 2.1} 150 63)`}
      cx="151"
      cy="63"
      rx={91 - i * 2.4}
      ry={29 + i * 0.55}
    />
  )),
  <>
    {repeat(12, (i) => (
      <path key={i} d={`M${4 + i * 10} 135l80 -120 80 120`} />
    ))}
    <circle cx="229" cy="25" r="14" fill="currentColor" />
  </>,
  <>
    {repeat(22, (i) => (
      <path
        key={i}
        d={`M-10 ${37 + i * 5} Q42 ${15 + i * 5} 80 ${62 + i * 3} T165 ${55 + i * 2} T285 ${21 + i * 5}`}
      />
    ))}
    <circle cx="133" cy="27" r="20" fill="currentColor" />
  </>,
  <g transform="rotate(-26 131 65)">
    {repeat(11, (i) => (
      <rect key={i} x={46 + i * 6} y={6 + i * 3} width="119" height="91" />
    ))}
  </g>,
  <>
    {repeat(23, (i) => (
      <ellipse
        key={i}
        transform={`rotate(${(180 * i) / 23} 142 60)`}
        cx="142"
        cy="60"
        rx="72"
        ry="22"
      />
    ))}
    <circle cx="142" cy="60" r="15" fill="currentColor" />
  </>,
  <>
    {repeat(14, (i) => (
      <path
        key={i}
        d={`M0 ${128 - i * 5}L86 ${79 - i * 4}L166 ${110 - i * 6}L260 ${58 - i * 5}`}
      />
    ))}
    {repeat(13, (i) => (
      <path key={i} d={`M${15 + i * 20} 155l40 -96`} />
    ))}
  </>,
  <>
    {repeat(12, (i) => (
      <rect
        key={i}
        transform={`rotate(${i * 30} 141 60)`}
        x="135"
        y="2"
        width="12"
        height="45"
        rx="6"
        fill="currentColor"
      />
    ))}
    {repeat(3, (i) => (
      <circle key={i} cx="141" cy="60" r={63 + 7 * i} />
    ))}
  </>,
  <g stroke="none" fill="currentColor">
    {repeat(15, (i) =>
      repeat(9, (j) =>
        i < 3 && j < 3 ? null : (
          <circle
            key={j}
            cx={8 + 17 * i}
            cy={2 + 15 * j}
            r={1.4 + 2.8 * (1 + Math.cos(i * 0.6 + j * 0.58))}
          />
        ),
      ),
    )}
  </g>,
];

export function ReferenceCover({ number }: { number: number }) {
  const index = number - 1;
  const edition = Math.floor(index / motifs.length);
  const [backgroundColor, color] = inks[(index + 4 * edition) % inks.length];
  return (
    <span
      className="reference-cover"
      aria-hidden="true"
      style={{ backgroundColor, color }}
    >
      <svg
        viewBox="0 0 260 120"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
      >
        {motifs[index % motifs.length]}
      </svg>
      <span>{String(number).padStart(2, "0")}</span>
    </span>
  );
}
