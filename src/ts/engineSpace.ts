import { linspace } from "./functions";
import { Konstanta } from "./konstan";
import { ObjekMassa } from "./konstan";
import type { Vector3D, Vector2D } from "./interface";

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
   * memetakan array koordinat 2D
   */
  potential_batch(positions: Vector2D[]): number[] {
    return positions.map((p) => this.potential(p.x, p.y));
  }

  /**
   * Menghitung gaya gravitasi dalam ruang 2D
   */
  gravity_force(posisi: Vector2D | Vector3D): Vector2D {
    const total: Vector2D = { x: 0, y: 0 };

    for (const obj of this.objek_massa) {
      const dx = obj.posisi.x - posisi.x;
      const dy = obj.posisi.y - posisi.y;

      const distSq = dx * dx + dy * dy;

      // Abaikan jika menghitung gaya terhadap dirinya sendiri
      if (distSq < 1e-6) continue;

      // Hitung jarak efektif menggunakan Gravitational Softening: sqrt(r² + ε²)
      const distEff = Math.sqrt(distSq + Konstanta.EPSILON_SQ);

      // Rumus fisika: F_skalar / distEff = (G * M) / (distEff³)
      const factor = (Konstanta.G * obj.massa) / (distEff * distEff * distEff);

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

    const BH_RADIUS = 1.8; // Radius visual Black Hole / Event Horizon

    const processPoint = (x: number, y: number): Vector3D => {
      const distToBH = Math.sqrt(x * x + y * y);
      let zVal = this.potential(x, y) * Konstanta.VISUAL_Z_SCALE;

      // JIKA TITIK ADA DI DALAM/DI BAWAH BLACK HOLE:
      // Batasi kedalaman Z agar garis masuk secara halus ke belakang piringan hitam, tidak menembus acak
      if (distToBH < BH_RADIUS) {
        zVal = -4.0; // Kunci batas cekungan maksimum di area pusat
      } else {
        zVal = Math.max(-4.0, zVal);
      }

      return { x, y, z: zVal };
    };

    // Garis Horizontal
    for (const c of vals) {
      const line: Vector3D[] = [];
      for (const xVal of space) line.push(processPoint(xVal, c));
      semua.push(line);
    }

    // Garis Vertikal
    for (const c of vals) {
      const line: Vector3D[] = [];
      for (const yVal of space) line.push(processPoint(c, yVal));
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
