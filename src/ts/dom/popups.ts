import type { DataInputPlanet } from "../interface";
import { updatePlanetDeletedSelected } from "./update";

// ppup di sini yang mengambang di tengah dan memiliki modal Overlay

export const popupAddPlanet = (
  btnAddPlanet: HTMLButtonElement,
  modalPlanet: HTMLDivElement,
  btnCloseModal: HTMLButtonElement,
  planetForm: HTMLFormElement,

  selectedDeletedPlanetTag: HTMLSelectElement,

  callbackAddPlanet: (data: DataInputPlanet) => void,
): void => {
  // Buka Modal saat Tombol "Add Planet" diklik
  btnAddPlanet.addEventListener("click", () => {
    modalPlanet.classList.remove("hidden");
  });

  // Tutup Modal saat Tombol Silang diklik
  btnCloseModal.addEventListener("click", () => {
    modalPlanet.classList.add("hidden");
  });

  // Tutup Modal jika area luar kotak (overlay) diklik
  modalPlanet.addEventListener("click", (e) => {
    if (e.target === modalPlanet) {
      modalPlanet.classList.add("hidden");
    }
  });

  // Intersepsi Data ketika Form disubmit
  planetForm.addEventListener("submit", (e: Event) => {
    e.preventDefault(); // Mencegah reload halaman

    // Kumpulkan data dari input form 2D (Sumbu Z dikunci ke 0.0)
    const dataPlanetBaru: DataInputPlanet = {
      nama: (document.getElementById("planet-name") as HTMLInputElement).value,
      massa: parseFloat(
        (document.getElementById("planet-mass") as HTMLInputElement).value,
      ),
      radius: parseFloat(
        (document.getElementById("planet-radius") as HTMLInputElement).value,
      ),
      posisi: {
        x: parseFloat(
          (document.getElementById("pos-x") as HTMLInputElement).value,
        ),
        y: parseFloat(
          (document.getElementById("pos-y") as HTMLInputElement).value,
        ),
        z: 0.0, // Dikunci ke 0.0
      },
      kecepatan: {
        vx: parseFloat(
          (document.getElementById("vel-x") as HTMLInputElement).value,
        ),
        vy: parseFloat(
          (document.getElementById("vel-y") as HTMLInputElement).value,
        ),
        vz: 0.0, // Dikunci ke 0.0
      },
      warna: (document.getElementById("planet-color") as HTMLSelectElement)
        .value,
    };

    console.log("Objek antariksa siap diorbitkan:", dataPlanetBaru);

    // Kirim data ke callback
    callbackAddPlanet(dataPlanetBaru);

    // data planet baru kirim ke <selecte> deleted
    updatePlanetDeletedSelected(selectedDeletedPlanetTag, dataPlanetBaru);

    // Bersihkan form & sembunyikan kembali pop-up setelah sukses
    planetForm.reset();
    modalPlanet.classList.add("hidden");
  });
};
