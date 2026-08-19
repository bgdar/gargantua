import type { DataInputPlanet } from "./interface";
import type { Renderer } from "./render";
import { LabelObjekMasa } from "./konstan";
import { buatOrbit } from "./utils";

/*
 * helper sub function atau hight order function , karena butuh 2 niali
 * gunakan untuk memasukan parameter render ( pertama kali ), setelah itu baru kirimkan yang menjadi callback
 */
export const helperAddPlanetFromData = (render: Renderer) => {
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

export const helperShowGridCoordinate = (render: Renderer) => {
  return function callback() {
    render.is_grid_label = !render.is_grid_label;
  };
};

export const helperPhotonShooting = (render: Renderer) => {
  return function callback() {
    const vx = (Math.random() - 0.5) * 0.2;
    const vy = (Math.random() - 0.5) * 0.2;

    render.tembak_photon(vx, vy);
  };
};

export const helperSetColorPhoton = (render: Renderer) => {
  return function callback(value: string) {
    render.photon_curr_color = value;
  };
};

export function helperPlanetDeletedSelect(render: Renderer) {
  return function callback(planet_name: string) {
    render.deletedPlanet(planet_name);
  };
}

export function helperGridColorSelect(render: Renderer) {
  return function callback(color: string) {
    render.grid_color = color;
  };
}
