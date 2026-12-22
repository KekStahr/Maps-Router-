/** Farben der Oberfläche. Farben der Route stehen in `route.ts`. */
export const colors = {
  surface: "#FFFFFF",
  background: "#F3F5F8",
  border: "#D5DBE3",
  text: "#14202E",
  textMuted: "#526071",
  /** Hauptknöpfe, z. B. "Losfahren". */
  primary: "#1558D6",
  onPrimary: "#FFFFFF",
  /** "Erledigt". */
  success: "#187A3D",
  onSuccess: "#FFFFFF",
  /** Zu schnell, Fehler, Löschen. */
  danger: "#C62828",
  onDanger: "#FFFFFF",
  /** Autos der Kollegen: bewusst unauffällig. */
  colleague: "#7A8593",
} as const;
