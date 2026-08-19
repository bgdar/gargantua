// di sini funciton function yang mengupdate tag yang ada di browser

import type { DataInputPlanet } from "../interface";

/*
 * tujuannya memasukna data baru ke dalam selected planet
 */
export function updatePlanetDeletedSelected(
  selectedTag: HTMLSelectElement,
  data: DataInputPlanet,
) {
  const option = document.createElement("option");

  option.value = data.nama.toLowerCase(); // ini yg menjaid penanda
  option.text = `${data.nama} (Radius: ${data.radius} km)`;
  option.style.color = data.warna;

  selectedTag.appendChild(option);
}
