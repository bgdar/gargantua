import type { Vector3D } from "./interface";

export const Konstanta = {
  G: 1.0, // grafitasi
  GRID_RANGE: 10.0,
  GRID_LINES: 36,
  GRID_POINTS: 90,

  FPS: 16,

  BH_MASS: 18.0,
  VISUAL_Z_SCALE: 0.4,

  // Softening parameter (epsilon kuadrat) untuk mencegah gaya gravitasi meledak (tak terhingga)
  // saat planet sangat dekat dengan singularity, tanpa merusak hukum 1/r² di jarak jauh.
  EPSILON_SQ: 0.35,

  // Memecah simulasi 1 frame menjadi 10 langkah kecil untuk akurasi orbit
  SUB_STEPS: 10,

  GM: function () {
    return this.G * this.BH_MASS;
  },

  DT_PLANET: 0.002,
  DT_PROTON: 0.008,
  MAX_TRAIL: 300,

  COLLISION_THRESHOLD: 0.5, // ambang tabrakan Ateroid

  // Radius batas penyedotan Black Hole
  EVENT_HORIZON: 1.0,
} as const;

export const LabelObjekMasa = {
  Bintang: "bintang",
  Asteroit: "asteroit",
  BlackHole: "BlackHole",
} as const;

// Setiap Objek punya Massa
export class ObjekMassa {
  // Array untuk menyimpan jejak posisi lawas (posisi 3D)
  public trail: Vector3D[] = [];

  constructor(
    public name: string, // nama objek
    public label: string, // label objek , misl binttang , asteroit , dll

    public posisi: Vector3D,
    public velocity: Vector3D,
    public massa: number,
    public radius_visual: number,
    public warna: string,
    initialTrail: Vector3D[] = [],
  ) {
    this.trail = initialTrail;
  }
}

export const colors = {
  // ------------ Spesifik warna --------------
  // Latar belakang ruang angkasa & Grid
  backgroundSpace: "#050508",
  grid: "rgba(38, 38, 58, 0.45)",

  // Komponen Lubang Hitam (Singularity & Aura)
  blackholeShadow: "#000000",
  blackholeGlow: "#FF444414",
  blackholeRingBase: "255, 51, 51", // Disimpan tanpa alpha agar bisa memakai template string `rgba(${colors.blackholeRingBase}, ${alphaPulse})`

  // Teks & Informasi Grafis
  hudText: "#d4d4d8",
  // ------------ Spesifik warna --------------

  planetBlue: "#3b82f6",
  planetRed: "#ef4444",
  planetGreen: "#22c55e",

  // Latar Belakang Utama
  hitamAntariksa: "#050508",
  biruDeepSpace: "#0a0a16",
  hitamPekat: "#000000",

  // Kelompok Biru & Cyan (Gas Nebula / Komet)
  biru: "#3b82f6",
  biruMuda: "#60a5fa",
  biruNeon: "#00d2ff",
  cyan: "#00ffff",
  aqua: "#22d3ee",

  // Kelompok Kuning & Emas (Bintang Kurcaci / Radiasi)
  kuning: "#fbbf24",
  kuningNeon: "#fef08a",
  emas: "#f59e0b",
  kuningPucat: "#fde047",
  kuningBintang: "#FFDC64CC",

  // Kelompok Abu-Abu (Asteroid / Debu Kosmik / HUD)
  abuAbu: "#9ca3af",
  abuAbuGelap: "#4b5563",
  abuAbuTerang: "#e5e7eb",
  perak: "#cbd5e1",

  // Kelompok Merah & Oranye (Supernova / Raksasa Merah)
  merah: "#ef4444",
  merahNeon: "#ff3333",
  merahMarun: "#991b1b",
  merahNebula: "#EF444426",
  oranye: "#f97316",
  oranyeNeon: "#ff6b00",
  oranyeAkresi: "#FF6E1E66",

  // Kelompok Hijau (Aurora Borealis / Radiasi Plasma)
  hijau: "#22c55e",
  hijauNeon: "#4ade80",
  emerald: "#10b981",
  hijauToska: "#2dd4bf",

  // Kelompok Ungu & Magenta (Deep Nebula / Dark Matter)
  ungu: "#a855f7",
  unguNeon: "#bf5af2",
  unguGelap: "#6b21a8",
  magenta: "#d946ef",
  merahMuda: "#ec4899",

  // Kelompok Putih (Cahaya Bintang / Teks Grafik)
  putihBintang: "#ffffff",
  putihPudar: "#d4d4d8",
  putihTulang: "#f4f4f5",
  putihSilau: "#ffffff",
} as const;
