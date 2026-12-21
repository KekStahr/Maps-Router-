import { pathCost } from "../matrix/pathCost";

type Matrix = readonly (readonly number[])[];

/**
 * 2-opt für gerichtete offene Wege: dreht das Teilstück i..j um.
 * Bei asymmetrischen Zeiten ändert sich dabei das ganze Teilstück,
 * darum werden die Kosten ehrlich komplett neu berechnet.
 * Gibt true zurück, wenn `order` verbessert wurde (nimmt die erste Verbesserung).
 */
export function improveByTwoOpt(matrix: Matrix, order: number[]): boolean {
  const base = pathCost(matrix, order);
  const scratch = order.slice(); // Arbeitskopie, wird pro Versuch zurückgesetzt
  for (let i = 0; i < order.length - 1; i++) {
    for (let j = i + 1; j < order.length; j++) {
      for (let k = i; k <= j; k++) scratch[k] = order[i + j - k] as number;
      if (pathCost(matrix, scratch) < base - 1e-9) {
        order.splice(0, order.length, ...scratch);
        return true;
      }
      for (let k = i; k <= j; k++) scratch[k] = order[k] as number;
    }
  }
  return false;
}
