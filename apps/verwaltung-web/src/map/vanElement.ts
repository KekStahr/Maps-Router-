export interface Van {
  readonly id: string;
  readonly name: string;
  readonly lat: number;
  readonly lng: number;
  readonly heading: number | null;
  /** Position älter als 2 Minuten: blass darstellen. */
  readonly stale: boolean;
  readonly selected: boolean;
  /** Zustand für Farbe und Wort: fährt, wartet, verspätet, unbekannt. */
  readonly state: "moving" | "waiting" | "late" | "idle";
  readonly stateWord: string;
}

// Einfacher Transporter von der Seite. Farbe kommt aus CSS (currentColor).
const VAN_SVG = `
<svg class="van-icon" viewBox="0 0 48 30" width="44" height="28" aria-hidden="true" focusable="false">
  <path d="M2 24V7a3 3 0 0 1 3-3h24l11 10h4a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z" fill="currentColor"/>
  <path d="M31 7l7 7h-7z" fill="#fff"/>
  <circle cx="13" cy="25" r="4.5" fill="#0E1A2B" stroke="#fff" stroke-width="1.5"/>
  <circle cx="37" cy="25" r="4.5" fill="#0E1A2B" stroke="#fff" stroke-width="1.5"/>
</svg>
<svg class="van-heading" viewBox="0 0 56 56" width="56" height="56" aria-hidden="true" focusable="false">
  <path d="M28 1l6 9H22z" fill="currentColor"/>
</svg>
<span class="van-name"></span>`;

/** Ein Auto als Knopf: per Tastatur erreichbar, Klick wählt den Techniker. */
export function createVanElement(onSelect: () => void): HTMLButtonElement {
  const el = document.createElement("button");
  el.type = "button";
  el.className = "van";
  el.innerHTML = VAN_SVG;
  el.addEventListener("click", onSelect);
  return el;
}

export function updateVanElement(el: HTMLButtonElement, van: Van): void {
  el.classList.toggle("is-stale", van.stale);
  el.dataset.state = van.state;
  el.classList.toggle("is-selected", van.selected);
  el.style.zIndex = van.selected ? "2" : "1";
  el.setAttribute(
    "aria-label",
    `${van.name}, ${van.stateWord}, auswählen`,
  );
  el.setAttribute("aria-pressed", String(van.selected));
  const name = el.querySelector<HTMLElement>(".van-name");
  if (name) name.textContent = van.name;
  const arrow = el.querySelector<SVGElement>(".van-heading");
  if (arrow) {
    arrow.style.visibility = van.heading === null ? "hidden" : "visible";
    arrow.style.transform = `rotate(${van.heading ?? 0}deg)`;
  }
}
