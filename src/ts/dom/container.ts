// container di sini yang mengambang di kiri kana   atas nawah bukan yang di tengah ( popup )

import type { LogHistoryItem } from "../interface";

export const containerKeys = (btnKeys: HTMLButtonElement) => {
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

export class containerHistoryManager {
  public historyList: Array<LogHistoryItem> = [];
  private container: HTMLElement;
  private listEl: HTMLElement;
  private btnClose: HTMLButtonElement;
  private btnClear: HTMLButtonElement;

  constructor() {
    this.container = document.getElementById("history-container")!;
    this.listEl = this.container.querySelector("#history-list")!;
    this.btnClose = this.container.querySelector(
      "#btn-close-history",
    ) as HTMLButtonElement;
    this.btnClear = this.container.querySelector(
      "#btn-clear-history",
    ) as HTMLButtonElement;

    this.initEvents();
  }

  private initEvents(): void {
    // Tutup modal via tombol X
    this.btnClose.addEventListener("click", () => this.closeModal());

    // Tutup modal jika klik di luar area modal (backdrop)
    this.container.addEventListener("click", (e) => {
      if (e.target === this.container) this.closeModal();
    });

    // Bersihkan Log
    this.btnClear.addEventListener("click", () => this.bersihkanLog());
  }

  /**
   * Menambahkan entri log baru ke dalam riwayat
   */
  public tambahLog(pesan: string, tipe: string): void {
    const jam = new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });

    const time = new Date();

    const logBaru: LogHistoryItem = {
      id: Math.random().toString(36).substring(2, 9),
      pesan,
      waktu: jam,
      createdAt: time.getTime(),
      tipe,
    };

    this.historyList.unshift(logBaru); // Masukkan log terbaru di posisi paling atas
    this.render();
  }

  /**
   * Menampilkan atau memperbarui isi modal
   */
  private render(): void {
    if (this.historyList.length === 0) {
      this.listEl.innerHTML = `<div style="text-align:center; color:#64748b; padding:16px;">Belum ada riwayat kejadian.</div>`;
      return;
    }

    this.listEl.innerHTML = this.historyList
      .map(
        (item) => `
        <div class="history-item ${item.tipe}">
          <span class="history-text">${item.pesan}</span>
          <span class="history-time">${item.waktu}</span>
        </div>
      `,
      )
      .join("");
  }

  // dapatkan log terbaru
  public getNewLog(): LogHistoryItem | null {
    const data = this.historyList.at(-1); // ambil terkahrit
    if (!data) return null;
    return data;
  }

  private openModal(): void {
    this.render();
    this.container.classList.remove("hidden");
  }

  private closeModal(): void {
    this.container.classList.add("hidden");
  }

  // fungsi pendukung utama untuk menjalakan
  public updateContainer(btnHistory: HTMLButtonElement): void {
    btnHistory.addEventListener("click", () => {
      if (!this.container.classList.contains("hidden")) {
        this.closeModal();
      } else {
        this.openModal();
      }
    });
  }

  public bersihkanLog(): void {
    this.historyList = [];
    this.render();
  }
}
