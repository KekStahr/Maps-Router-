/** Dauer von Animationen in ms. */
export const durations = {
  /** Knöpfe, Ein- und Ausblenden. */
  fast: 150,
  /** Karten und Leisten. */
  normal: 300,
  /** Kamera folgt der GPS-Position (etwa ein Fix pro Sekunde). */
  cameraFollow: 1000,
  /** Ein Hüpfer des Vans im Ladebildschirm. */
  vanBounce: 600,
  /** Wechsel der Sprüche im Ladebildschirm. */
  loadingMessage: 2500,
} as const;
