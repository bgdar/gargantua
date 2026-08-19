// interface untuk menggantikan np.ndarray (Vektor 3D) jika di python
export interface Vector3D {
  x: number;
  y: number;
  z: number;
}

export interface Vector2D {
  x: number;
  y: number;
}

/*
 * type untuk data planet
 */
export interface DataInputPlanet {
  nama: string;
  massa: number;
  radius: number;
  posisi: { x: number; y: number; z: number };
  kecepatan: { vx: number; vy: number; vz: number };
  warna: string;
}

export interface PartikelLedakan {
  posisi: { x: number; y: number; z: number };
  kecepatan: { x: number; y: number; z: number };
  warna: string;
  ukuran: number;
  life: number; // Bernilai 1.0 (baru lahir) sampai 0.0 (mati/pudar)
  decay: number; // Kecepatan memudar tiap frame
}

export interface LogHistoryItem {
  id: string;
  pesan: string;
  waktu: string;
  createdAt: number; // tymer
  tipe: string; // cek by Lable : planets | asteroit |
}


