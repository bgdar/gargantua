export interface LogHistoryItem {
  id: string;
  pesan: string;
  waktu: string;
  tipe: "blackhole" | "collision" | "system";
}

export class HistoryManager {
  private historyList: LogHistoryItem[] = [];
  private modalEl: HTMLElement;
  private listEl: HTMLElement;
  private btnClose: HTMLButtonElement;
  private btnClear: HTMLButtonElement;

  constructor() {
    this.modalEl = document.getElementById("modal-history")!;
    this.listEl = document.getElementById("history-list")!;
    this.btnClose = document.getElementById(
      "btn-close-history",
    ) as HTMLButtonElement;
    this.btnClear = document.getElementById(
      "btn-clear-history",
    ) as HTMLButtonElement;

    this.initEvents();
  }

  private initEvents(): void {
    // Tutup modal via tombol X
    this.btnClose.addEventListener("click", () => this.tutupModal());

    // Tutup modal jika klik di luar area modal (backdrop)
    this.modalEl.addEventListener("click", (e) => {
      if (e.target === this.modalEl) this.tutupModal();
    });

    // Bersihkan Log
    this.btnClear.addEventListener("click", () => this.bersihkanLog());
  }

  /**
   * Menambahkan entri log baru ke dalam riwayat
   */
  public tambahLog(
    pesan: string,
    tipe: "blackhole" | "collision" | "system" = "system",
  ): void {
    const jam = new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });

    const logBaru: LogHistoryItem = {
      id: Math.random().toString(36).substring(2, 9),
      pesan,
      waktu: jam,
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

  public bukaModal(): void {
    this.render();
    this.modalEl.classList.remove("hidden");
  }

  public tutupModal(): void {
    this.modalEl.classList.add("hidden");
  }

  public bersihkanLog(): void {
    this.historyList = [];
    this.render();
  }
}
