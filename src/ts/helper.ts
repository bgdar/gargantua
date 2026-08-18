import type { DataInputPlanet } from "./interface";
import type { Renderer } from "./render";
import { LabelObjekMasa } from "./konstan";
import { buatOrbit } from "./functions";

/*
 * helper sub function atau hight order function , karena butuh 2 niali
 * gunakan untuk memasukan parameter render ( pertama kali ), setelah itu baru kirimkan yang menjadi callback
 */
export const addPlanetFromData = (render: Renderer) => {
  return function callback(data: DataInputPlanet): void {
    // Skalakan posisi jika nilainya terlalu besar (misal 100 diskalakan ke kisaran 7-8)
    // Jika koordinat input sudah sesuai skala dunia, hilangkan pembagian / 12.5 ini

    render.tambahPlanet(
      buatOrbit(
        data.nama,
        LabelObjekMasa.Bintang, // atau "Planet"
        data.posisi.x,
        data.posisi.y,
        data.massa,
        data.radius,
        data.warna,
        data.kecepatan.vx, // Menggunakan V_X dari modal
        data.kecepatan.vy, // Menggunakan V_Y dari modal
      ),
    );
  };
};

export const showGridKoordinat = (render: Renderer) => {
  return function callback() {
    render.is_grid_label = !render.is_grid_label;
  };
};

export const helperTembakProton = (render: Renderer) => {
  return function callback() {
    const vx = (Math.random() - 0.5) * 0.2;
    const vy = (Math.random() - 0.5) * 0.2;

    render.tembak_proton(vx, vy);
  };
};

export const helperSetColorProton = (render: Renderer) => {
  return function callback(value: string) {
    render.proton_curr_color = value;
  };
};
