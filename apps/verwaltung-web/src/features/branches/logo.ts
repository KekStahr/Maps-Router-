export const MAX_LOGO_PX = 96;
/** Grenze der Datenbank (branches.logo). */
export const MAX_LOGO_CHARS = 70_000;

/** Auf höchstens `max` Pixel Kantenlänge verkleinern, Seitenverhältnis bleibt, nie vergrößern. */
export function fitSize(width: number, height: number, max = MAX_LOGO_PX): { width: number; height: number } {
  const scale = Math.min(1, max / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

/** Ist das ein kleines Bild als Data-URL (PNG, JPEG, WebP; kein SVG), das die Datenbank annimmt? */
export function isValidLogo(value: unknown): boolean {
  return typeof value === "string" && /^data:image\/(webp|png|jpeg);base64,/.test(value) && value.length <= MAX_LOGO_CHARS;
}

export class LogoError extends Error {}

/** Bilddatei im Browser auf 96 x 96 verkleinern: WebP, sonst PNG. Wirft `LogoError` mit deutschem Text. */
export async function logoFromFile(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new LogoError("Das ist keine Bilddatei.");
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new LogoError("Das Bild konnte nicht gelesen werden.");
  }
  const { width, height } = fitSize(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  // Wo WebP nicht geht, liefert der Browser PNG; beides ist erlaubt.
  for (const quality of [0.85, 0.6, 0.4]) {
    const url = canvas.toDataURL("image/webp", quality);
    if (isValidLogo(url)) return url;
    if (url.startsWith("data:image/png")) break;
  }
  const png = canvas.toDataURL("image/png");
  if (isValidLogo(png)) return png;
  throw new LogoError("Das Logo ist auch verkleinert noch zu groß. Nimm ein einfacheres Bild.");
}
