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
) => {
  //Fungsi Buka Modal saat Tombol "Add Planet" diklik
  btnAddPlanet.addEventListener("click", () => {
    modalPlanet.classList.remove("hidden");
  });

  //Fungsi Tutup Modal saat Tombol Silang diklik
  btnCloseModal.addEventListener("click", () => {
    modalPlanet.classList.add("hidden");
  });

  //Fungsi Tutup Modal jika area luar kotak (overlay) diklik
  modalPlanet.addEventListener("click", (e) => {
    if (e.target === modalPlanet) {
      modalPlanet.classList.add("hidden");
    }
  });

  //Intersepsi Data ketika Form disubmit
  planetForm.addEventListener("submit", (e: Event) => {
    e.preventDefault(); // Mencegah halaman reload otomatis

    // Kumpulkan seluruh data dari input form
    const dataPlanetBaru = {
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
        z: parseFloat(
          (document.getElementById("pos-z") as HTMLInputElement).value,
        ),
      },
      kecepatan: {
        vx: parseFloat(
          (document.getElementById("vel-x") as HTMLInputElement).value,
        ),
        vy: parseFloat(
          (document.getElementById("vel-y") as HTMLInputElement).value,
        ),
        vz: parseFloat(
          (document.getElementById("vel-z") as HTMLInputElement).value,
        ),
      },
      warna: (document.getElementById("planet-color") as HTMLSelectElement)
        .value,
    };

    // --- MASUKKAN KE SISTEM SIMULASI ANDA DI SINI ---
    // Contoh penggunaan:
    // systemSimulasi.tambahObjek(new Planet(dataPlanetBaru));
    console.log("Objek antariksa siap diorbitkan:", dataPlanetBaru);

    // Bersihkan form & sembunyikan kembali pop-up setelah sukses
    planetForm.reset();
    modalPlanet.classList.add("hidden");
  });
};
