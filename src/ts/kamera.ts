import type { Vector3D, Vector2D } from "./interface";
export class Kamera3D {
  constructor(
    public azimuth: number = -162,
    public elevasi: number = 41,
    public jarak: number = 14.0,
    // Diisi dengan titik tengah canvas nanti
    public offset_x: number = 0.0,
    public offset_y: number = 0.0,
  ) {}

  proyeksi(titik_3D: Vector3D): Vector2D {
    // rumus :  radian = derajat * (pi / 180
    const az = (this.azimuth * Math.PI) / 180;
    const el = (this.elevasi * Math.PI) / 180;

    const cos_az = Math.cos(az);
    const sin_az = Math.sin(az);
    const cos_el = Math.cos(el);
    const sin_el = Math.sin(el);

    const x1 = titik_3D.x * cos_az - titik_3D.y * sin_az;
    const y1 = titik_3D.x * sin_az + titik_3D.y * cos_az;
    const y2 = y1 * sin_el + titik_3D.z * cos_el;

    let depth = this.jarak + y1 * cos_el + titik_3D.z * sin_el;
    depth = Math.max(0.1, depth); // clip

    // Faktor pengali skala agar objek membesar/mengecil sesuai jarak
    const scale = (this.jarak / depth) * 20;

    // Posisikan X ke tengah canvas
    const sx = x1 * scale + this.offset_x;

    // mengguankan (-) bukan pertambahan (+)
    // Ini untuk membalik sumbu Y  jika di Matplotlib ke sumbu Y Canvas agar tidak terbalik
    const sy = this.offset_y - y2 * scale;

    return { x: sx, y: sy };
  }

  proyeksiBanyak(daftarTitik3D: Vector3D[]): Vector2D[] {
    return daftarTitik3D.map((titik) => this.proyeksi(titik));
  }
}
