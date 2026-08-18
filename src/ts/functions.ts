import { Konstanta, LabelObjekMasa, ObjekMassa } from "./konstan";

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

/*
 * Fungsi pembantu pembuat planet dengan kecepatan orbit melingkar stabil: v = sqrt(GM / r)
 * @Paramas Label : LabelObjekMasa
 */
export function buatOrbit(
  name: string,
  label: string,
  x: number,
  y: number,
  massa: number = 1.0,
  radius: number = 6,
  color: string,
  vx?: number,
  vy?: number,
): ObjekMassa {
  let velX = vx;
  let velY = vy;

  if (velX === undefined || velY === undefined) {
    const r = Math.sqrt(x * x + y * y);
    if (r > 0) {
      //Rumus kecepatan orbit presisi
      const vMag = Math.sqrt(Konstanta.GM() / r);
      velX = (-y / r) * vMag;
      velY = (x / r) * vMag;
    } else {
      velX = 0;
      velY = 0;
    }
  }

  return new ObjekMassa(
    name,
    label,
    // { x: x, y: y, z: 0.0 },
    // { x: (-y / r) * vMag, y: (x / r) * vMag, z: 0.0 }, // Vektor tegak lurus (-y, x)
    { x: x, y: y, z: 0.0 },
    { x: velX, y: velY, z: 0.0 },
    massa,
    radius,
    color,
  );
}

export function buatAsteroid(
  name: string,
  x: number,
  y: number,
  vx: number,
  vy: number,
  massa: number = 0.05, // Massa kecil
  radius: number = 3, // Ukuran visual kecil
  color: string = "#a3a3a3",
): ObjekMassa {
  return new ObjekMassa(
    name,
    LabelObjekMasa.Asteroit,
    { x: x, y: y, z: 0.0 },
    { x: vx, y: vy, z: 0.0 },
    massa,
    radius,
    color,
  );
}
