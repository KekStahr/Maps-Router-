/** Liest eine Matrix-Zelle sicher aus (strict-Indexzugriff gibt sonst undefined). */
export function cell(matrix: readonly (readonly number[])[], from: number, to: number): number {
  const value = matrix[from]?.[to];
  if (value === undefined) throw new Error(`Matrix hat keine Zelle [${from}][${to}]`);
  return value;
}
