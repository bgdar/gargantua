export function actionToggleShowGridkoordinat(
  btnShowGridKoordinat: HTMLButtonElement,
  callback: () => void,
): void {
  btnShowGridKoordinat.addEventListener("click", callback);
}

export function actionTembakProton(
  btntembakProton: HTMLButtonElement,
  callback: () => void,
): void {
  btntembakProton.addEventListener("click", callback);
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
