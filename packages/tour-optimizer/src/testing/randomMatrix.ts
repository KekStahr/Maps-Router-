/** Kleiner deterministischer Zufallsgenerator (mulberry32) für reproduzierbare Tests. */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Zufällige Punkte in der Ebene -> Matrix (Sekunden). `asymmetry` > 0 macht Hin- und Rückweg verschieden. */
export function randomMatrix(stops: number, seed: number, asymmetry = 0): number[][] {
  const rnd = seededRandom(seed);
  const pts = Array.from({ length: stops + 1 }, () => ({ x: rnd() * 1800, y: rnd() * 1800 }));
  return pts.map((a, i) =>
    pts.map((b, j) => {
      if (i === j) return 0;
      const base = Math.hypot(a.x - b.x, a.y - b.y);
      return base * (1 + asymmetry * rnd());
    }),
  );
}
