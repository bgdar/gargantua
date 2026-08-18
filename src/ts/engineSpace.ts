import { ObjekMassa } from "./types";
import type { Vector3D, Vector2D } from "./types";
import { Konstanta } from "./types";
import { linspace } from "./functions";

export class EngineSpacetime {
  public objek_massa: ObjekMassa[] = [];

  constructor() {}

  /**
   * Menambahkan objek massa baru ke dalam sistem simulasi
   */
  tambah_objek(obj: ObjekMassa): void {
    this.objek_massa.push(obj);
  }

  /**
   * Menghitung potensial gravitasi pada titik koordinat 2D (x, y)
   */
  potential(x: number, y: number): number {
    let z = 0.0;
    for (const obj of this.objek_massa) {
      const dx = x - obj.posisi.x;
      const dy = y - obj.posisi.y;
      // Ditambah 0.35 sebagai softening factor agar tidak terjadi pembagian dengan nol
      const r = Math.sqrt(dx * dx + dy * dy + 0.35);
      z += -(Konstanta.G * obj.massa) / r;
    }
    return z;
  }

  /**
   * Menggantikan potential_batch NumPy dengan memetakan array koordinat 2D
   */
  potential_batch(positions: Vector2D[]): number[] {
    return positions.map((p) => this.potential(p.x, p.y));
  }

  /**
   * Menghitung gaya gravitasi dalam ruang 2D
   */
  gravity_force(posisi: Vector2D): Vector2D {
    const total: Vector2D = { x: 0, y: 0 };

    for (const obj of this.objek_massa) {
      // direction = obj.posisi - posisi
      const dx = obj.posisi.x - posisi.x;
      const dy = obj.posisi.y - posisi.y;

      const dist = Math.sqrt(dx * dx + dy * dy) + 0.15;

      // Rumus fisika asli: direction / dist * (G * massa) / (dist^2)
      const factor = (Konstanta.G * obj.massa) / (dist * dist * dist);
      total.x += dx * factor;
      total.y += dy * factor;
    }
    return total;
  }

  /**
   * Menghitung gaya gravitasi dalam ruang 3D (Z pusat massa diasumsikan 0.0)
   */
  gravity_force_3d(posisi_3d: Vector3D): Vector3D {
    const total: Vector3D = { x: 0, y: 0, z: 0 };

    for (const obj of this.objek_massa) {
      // obj_pos = [obj.posisi.x, obj.posisi.y, 0.0]
      const dx = obj.posisi.x - posisi_3d.x;
      const dy = obj.posisi.y - posisi_3d.y;
      const dz = 0.0 - posisi_3d.z;

      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz) + 0.15;
      const factor = (Konstanta.G * obj.massa) / (dist * dist * dist);

      total.x += dx * factor;
      total.y += dy * factor;
      total.z += dz * factor;
    }
    return total;
  }

  /**
   * Membuat kisi-kisi ruang waktu melengkung (Accretion Disk Grid)
   * Output dirancang mempermudah rendering Canvas 2D: Array dari kumpulan Garis Lintasan 3D
   */
  generate_grid(): Vector3D[][] {
    const range_grid = Konstanta.GRID_RANGE;
    const garis = Konstanta.GRID_LINES;
    const titik = Konstanta.GRID_POINTS;

    const vals = linspace(-range_grid, range_grid, garis);
    const space = linspace(-range_grid, range_grid, titik);
    const semua: Vector3D[][] = [];

    // 1. Membuat garis-garis sejajar sumbu X
    for (const c of vals) {
      const line: Vector3D[] = [];
      for (const xVal of space) {
        const zVal = this.potential(xVal, c);
        line.push({ x: xVal, y: c, z: zVal });
      }
      semua.push(line);
    }

    //  Membuat garis-garis sejajar sumbu Y
    for (const c of vals) {
      const line: Vector3D[] = [];
      for (const yVal of space) {
        const zVal = this.potential(c, yVal);
        line.push({ x: c, y: yVal, z: zVal });
      }
      semua.push(line);
    }

    return semua;
  }

  /**
   * Menghitung Energi Kinetik (KE), Energi Potensial (PE), dan Total Energi Sistem
   */
  total_energi(): { kinetic: number; potential: number; total: number } {
    let ke = 0.0;
    let pe = 0.0;

    for (let i = 0; i < this.objek_massa.length; i++) {
      const obj = this.objek_massa[i];

      // Energi Kinetik: 0.5 * m * (vx^2 + vy^2 + vz^2)
      const vSq =
        obj.velocity.x * obj.velocity.x +
        obj.velocity.y * obj.velocity.y +
        obj.velocity.z * obj.velocity.z;
      ke += 0.5 * obj.massa * vSq;

      // Energi Potensial antar objek
      for (let j = 0; j < this.objek_massa.length; j++) {
        if (i === j) continue;
        const other = this.objek_massa[j];

        const dx = obj.posisi.x - other.posisi.x;
        const dy = obj.posisi.y - other.posisi.y;
        const dz = obj.posisi.z - other.posisi.z;
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz) + 0.15;

        pe += (-0.5 * (Konstanta.G * obj.massa * other.massa)) / dist;
      }
    }

    return {
      kinetic: ke,
      potential: pe,
      total: ke + pe,
    };
  }
}

// contoh penggunaan
//const engine = new EngineSpacetime();
// ... tambah objek black hole ke engine ...

// function drawGrid(ctx: CanvasRenderingContext2D, kamera: Kamera3D) {
//     const gridData = engine.generate_grid();
//
//     ctx.strokeStyle = "rgba(0, 150, 255, 0.2)"; // Warna grid tipis transparan
//     ctx.lineWidth = 1;
//
//     for (const line of gridData) {
//         if (line.length === 0) continue;
//
//         ctx.beginPath();
//         // Proyeksikan titik awal dari garis lintasan ke koordinat 2D layar
//         const startPos = kamera.proyeksi(line[0]);
//         ctx.moveTo(startPos.x, startPos.y);
//
//         // Sambungkan sisa titik di dalam garis tersebut
//         for (let i = 1; i < line.length; i++) {
//             const pos = kamera.proyeksi(line[i]);
//             ctx.lineTo(pos.x, pos.y);
//         }
//         ctx.stroke();
//     }
// }
