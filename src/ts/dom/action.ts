// Action di sini adalah jenis Button , input , yang memliki aktraksi maka di tempatkan di sini
// karena butuh render , maka di bungkus dengan Hight Order Function

export function actionToggleShowGridkoordinat(
  btnShowGridKoordinat: HTMLButtonElement,
  callback: () => void,
): void {
  btnShowGridKoordinat.addEventListener("click", callback);
}

export function actionShootingProton(
  btnShootingProtonTag: HTMLButtonElement,
  callback: () => void,
): void {
  btnShootingProtonTag.addEventListener("click", callback);
}

export function actionSetProtonColor(
  selectProtonColor: HTMLSelectElement,
  callback: (value: string) => void,
): void {
  //eksekusi awal dengan nilai default saat ini
  callback(selectProtonColor.value);

  //  Jalankan callback setiap kali pengguna memilih warna baru
  selectProtonColor.addEventListener("change", () => {
    callback(selectProtonColor.value);
  });
}

export function actionPlanetDeletedSelect(
  selectedTag: HTMLSelectElement,
  callback: (planet_name: string) => void,
): void {
  selectedTag.addEventListener("change", (event: Event) => {
    const target = event.target as HTMLSelectElement;
    // kirim data planet untuk deleted juga
    callback(target.value);

    //  Cari elemen option yang value-nya cocok dan hapus
    const optionToDelete = selectedTag.querySelector(
      `option[value="${target.value}"]`,
    );
    if (optionToDelete) {
      optionToDelete.remove();
    }
  });
}

export function actionGridColorSelect(
  selectedGridShowTag: HTMLSelectElement,
  callback: (color: string) => void,
) {
  selectedGridShowTag.addEventListener("change", (event: Event) => {
    const target = event.target as HTMLSelectElement;

    // Ambil value langsung dari target yang memicu event
    callback(target.value);
  });
}
