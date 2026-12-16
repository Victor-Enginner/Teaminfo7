const glyphs = "天星光影月空火風水夜夢力心志雷金桜龍道花雲雨";
function network(seed: number, cols: number, rows: number) {
  let state = seed;
  const random = () => (state = (state * 16807) % 2147483647) / 2147483647;
  const points = Array.from({ length: cols * rows }, (_, i) => ({
    x: (((i % cols) + random()) * 1440) / cols,
    y: ((Math.floor(i / cols) + random()) * 940) / rows,
    size: 11 + Math.round(random() * 15),
    opacity: 0.35 + random() * 0.64,
    character: glyphs[Math.floor(random() * glyphs.length)],
  }));
  return (
    <g>
      {points.map(({ x, y }, i) =>
        points.slice(i + 1).map(({ x: x2, y: y2 }, j) => {
          const d = Math.hypot(x2 - x, y2 - y);
          return d < 196 ? (
            <line
              key={i + "-" + j}
              x1={x}
              y1={y}
              x2={x2}
              y2={y2}
              stroke="currentColor"
              opacity={0.5 * (1 - d / 200)}
            />
          ) : null;
        }),
      )}
      {points.map(({ x, y, character, size, opacity }, i) => (
        <text
          key={i}
          x={x}
          y={y}
          fill="currentColor"
          fontSize={size}
          opacity={opacity}
          textAnchor="middle"
          dominantBaseline="central"
        >
          {character}
        </text>
      ))}
    </g>
  );
}
export function BackgroundGrid() {
  return (
    <div aria-hidden="true" className="backdrop-grid">
      <svg
        className="kanji"
        viewBox="0 0 1440 940"
        preserveAspectRatio="xMidYMid slice"
        focusable="false"
      >
        {network(899, 12, 8)}
        {network(284, 7, 5)}
      </svg>
    </div>
  );
}
