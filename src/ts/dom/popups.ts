import type { DataInputPlanet } from "./interface";

export const popupKeys = () => {
  const btnKeys = document.getElementById("btn-keys") as HTMLButtonElement;
  const keysContainer = document.getElementById(
    "keys-container",
  ) as HTMLDivElement;

  // Toggle class 'hidden' saat tombol Keys ditekan
  btnKeys.addEventListener("click", (e) => {
    e.stopPropagation(); // Mencegah event merembet ke canvas
    keysContainer.classList.toggle("hidden");
  });

  // Otomatis tutup panel jika pengguna mengklik area luar panel/canvas
  document.addEventListener("click", (e) => {
    const target = e.target as HTMLElement;
    if (!keysContainer.contains(target) && target !== btnKeys) {
      keysContainer.classList.add("hidden");
    }
  });
};

export const popupAddPlanet = (
  btnAddPlanet: HTMLButtonElement,
  modalPlanet: HTMLDivElement,
  btnCloseModal: HTMLButtonElement,
  planetForm: HTMLFormElement,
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

    // Bersihkan form & sembunyikan kembali pop-up setelah sukses
    planetForm.reset();
    modalPlanet.classList.add("hidden");
  });
};
