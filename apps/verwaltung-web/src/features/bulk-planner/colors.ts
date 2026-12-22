/** Eine Farbe pro Techniker in der Vorschau, gut unterscheidbar auf der dunklen Karte. */
const PALETTE = ["#1FC2AE", "#F5A524", "#7AA7FF", "#E879C9", "#A3D65C", "#FF8A5B", "#B79CFF", "#4FD1E8", "#F2D15C", "#FF6F91"];

export const colorFor = (index: number) => PALETTE[index % PALETTE.length]!;
