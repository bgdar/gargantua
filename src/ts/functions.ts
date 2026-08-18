export function linspace(start: number, stop: number, num: number): number[] {
  const arr: number[] = [];
  const step = (stop - start) / (num - 1);
  for (let i = 0; i < num; i++) {
    arr.push(start + step * i);
  }
  return arr;
}

/*
 * Fungsi pembantu untuk mengubah Hex ke RGBA transparan
 * // Contoh pemakaian pada ekor lintasan planet merah
 * this.ctx.strokeStyle = hexToRgba(colors.merahNeon, 0.3);
 */
export function hexToRgba(hex: string, alpha: number): string {
  // Jika formatnya #ffffff
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
