/**
 * Entfernung für die Sprachansage im Dativ, wie echte Navis:
 * unter 1 km in 50-m-Schritten ("300 Metern"), danach in halben Kilometern
 * ("einem Kilometer", "1,5 Kilometern"), ab 10 km ganze Kilometer.
 */
export function formatDistanceGerman(meters: number): string {
  const safe = Math.max(0, Number.isFinite(meters) ? meters : 0);
  const stepped = Math.max(50, Math.round(safe / 50) * 50);
  if (stepped < 1000) return `${stepped} Metern`;

  const km = safe >= 10_000 ? Math.round(safe / 1000) : Math.round(safe / 500) / 2;
  if (km === 1) return "einem Kilometer";
  return `${String(km).replace(".", ",")} Kilometern`;
}
