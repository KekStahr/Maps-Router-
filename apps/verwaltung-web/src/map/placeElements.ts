import { iconSvg } from "../features/branches/branchIcons";
import { isValidLogo } from "../features/branches/logo";

export interface BranchPin {
  readonly id: string;
  readonly lat: number;
  readonly lng: number;
  readonly name: string;
  /** Gesellschaft / Tochterunternehmen. */
  readonly companyLabel: string | null;
  readonly icon: string;
  readonly logo: string | null;
}

export interface HomePin {
  readonly id: string;
  readonly lat: number;
  readonly lng: number;
  readonly name: string;
}

/** Filiale: Logo oder Symbol; Name (und Gesellschaft) beim Darüberfahren. */
export function createPlaceElement(): HTMLElement {
  const el = document.createElement("div");
  el.setAttribute("role", "img");
  el.innerHTML = '<span class="place-mark"></span><span class="place-label"></span>';
  return el;
}

function fill(el: HTMLElement, kind: "branch" | "home", icon: string, logo: string | null, title: string, lines: readonly string[]) {
  // classList: maplibre hat schon "maplibregl-marker" gesetzt, das muss bleiben.
  el.classList.add("place", `place-${kind}`);
  el.setAttribute("aria-label", title);
  el.title = title;
  const mark = el.querySelector<HTMLElement>(".place-mark")!;
  mark.replaceChildren();
  if (logo && isValidLogo(logo)) {
    const img = document.createElement("img");
    img.src = logo;
    img.alt = "";
    img.width = 28;
    img.height = 28;
    mark.append(img);
  } else {
    mark.innerHTML = iconSvg(icon, 18);
  }
  const label = el.querySelector<HTMLElement>(".place-label")!;
  label.replaceChildren(...lines.map((text, i) => Object.assign(document.createElement(i === 0 ? "strong" : "span"), { textContent: text })));
}

export function updateBranchElement(el: HTMLElement, b: BranchPin): void {
  fill(el, "branch", b.icon, b.logo, b.companyLabel ? `${b.name}, ${b.companyLabel}` : b.name, [b.name, ...(b.companyLabel ? [b.companyLabel] : [])]);
}

export function updateHomeElement(el: HTMLElement, h: HomePin): void {
  fill(el, "home", "haus", null, `Zuhause von ${h.name}`, [h.name]);
}
