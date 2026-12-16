/**
 * Line engraving like the guilloche patterns on Indian share certificates and
 * stamp paper. One wave is drawn, then repeated at small rotations.
 */
function wave(radius: number, depth: number, lobes: number) {
  const points = 180;
  let path = "";
  for (let i = 0; i < points; i += 1) {
    const angle = (i / points) * Math.PI * 2;
    const r = radius + depth * Math.cos(lobes * angle);
    path += `${i ? "L" : "M"}${(r * Math.cos(angle)).toFixed(1)} ${(r * Math.sin(angle)).toFixed(1)}`;
  }
  return `${path}Z`;
}

const bands = [
  { id: "rosette-outer", path: wave(158, 34, 12), repeat: 12, lobes: 12 },
  { id: "rosette-inner", path: wave(98, 18, 9), repeat: 8, lobes: 9 },
];

export function Rosette({ className }: { className?: string }) {
  return (
    <svg viewBox="-200 -200 400 400" className={className} aria-hidden fill="none" stroke="currentColor">
      <defs>
        {bands.map((band) => (
          <path key={band.id} id={band.id} d={band.path} strokeWidth="0.7" />
        ))}
      </defs>
      {bands.map((band) =>
        Array.from({ length: band.repeat }, (_, i) => (
          <use
            key={`${band.id}-${i}`}
            href={`#${band.id}`}
            transform={`rotate(${((360 / band.lobes) * i) / band.repeat})`}
          />
        )),
      )}
      <circle r="76" strokeWidth="1" />
      <circle r="197" strokeWidth="1" />
    </svg>
  );
}
