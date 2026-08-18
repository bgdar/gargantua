import type { Vector3D, Vector2D } from "./types";

export class Kamera3D {
  constructor(
    public azimuth: number = -35.0,
    public elevasi: number = 22.0,
    public jarak: number = 16.0,
    // Diisi dengan titik tengah canvas nanti
    public offset_x: number = 0.0,
    public offset_y: number = 0.0,
  ) {}

  proyeksi(titik: Vector3D): Vector2D {
    const az = (this.azimuth * Math.PI) / 180;
    const el = (this.elevasi * Math.PI) / 180;

    const cos_az = Math.cos(az);
    const sin_az = Math.sin(az);
    const cos_el = Math.cos(el);
    const sin_el = Math.sin(el);

    const x1 = titik.x * cos_az - titik.y * sin_az;
    const y1 = titik.x * sin_az + titik.y * cos_az;
    const y2 = y1 * sin_el + titik.z * cos_el;

    let depth = this.jarak - y1 * cos_el + titik.z * sin_el;
    depth = Math.max(0.2, depth);

    // Faktor pengali skala agar objek membesar/mengecil sesuai jarak
    const scale = this.jarak / depth;

    // Posisikan X ke tengah canvas
    const sx = x1 * scale + this.offset_x;

    // mengguankan (-) bukan pertambahan (+)
    // Ini untuk membalik sumbu Y  jika di Matplotlib ke sumbu Y Canvas agar tidak terbalik
    const sy = this.offset_y - y2 * scale;

    return { x: sx, y: sy };
  }

  proyeksiBanyak(daftarTitik: Vector3D[]): Vector2D[] {
    return daftarTitik.map((titik) => this.proyeksi(titik));
  }
}

// contoh penggunaan
//const canvas = document.querySelector("canvas") as HTMLCanvasElement;
// canvas.width = window.innerWidth;
// canvas.height = window.innerHeight;
//
// // Tentukan titik tengah layar
// const cx = canvas.width / 2;
// const cy = canvas.height / 2;
//
// // Buat kamera dengan offset tepat di tengah canvas
// const kamera = new Kamera3D(-35.0, 22.0, 16.0, cx, cy);
