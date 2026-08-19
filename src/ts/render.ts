import { EngineSpacetime } from "./engineSpace";
import { Kamera3D } from "./kamera";
import { buatAsteroid, buatOrbit } from "./utils";
import type { PartikelLedakan, Vector2D, Vector3D } from "./interface";
import { colors, Konstanta, LabelObjekMasa, ObjekMassa } from "./konstan";
import type { containerHistoryManager } from "./dom/container";
// import type { HistoryManager } from "./dom/history";

export class Renderer {
  private kamera: Kamera3D;
  private engine: EngineSpacetime;
  private paused: boolean = false;

  // Grid line
  public grid_color: string = colors.grid;
  public is_grid_label: boolean = false;

  // log | sudah dengan history
  // public logs: Array<{ pesan: string; waktu: number }> = [];

  private frame_count: number = 0;
  private riwayat_fps: number[] = [];
  private waktu_sebelumnya: number = performance.now();

  public listPartikel: PartikelLedakan[] = [];

  private blackhole: ObjekMassa;
  public planets: ObjekMassa[] = [];
  // untuk photon rencanyana bisa di tembak banyak , cuman untuk sekarang masih discusi wkwk
  // public photons: ObjekMassa[] = [];

  // Asterod
  private asteroidCounter: number = 1;

  // photon 3D state
  private photon_pos: Vector3D = { x: 0, y: 0, z: 0 };
  private photon_vel: Vector3D = { x: 0, y: 0, z: 0 };
  private photon_trail: Vector3D[] = [];
  private photon_hidup: boolean = false;
  public photon_curr_color: string = colors.kuning;

  // Input state
  private drag: boolean = false;
  private mouse_button: number | null = null;
  private prev_x: number = 0;
  private prev_y: number = 0;

  constructor(
    private canvas: HTMLCanvasElement,
    private ctx: CanvasRenderingContext2D,
    private history: containerHistoryManager,
  ) {
    // Paskan ukuran canvas ke ukuran window layar penuh
    this.resizeCanvas();

    // Inisialisasi Kamera & Engine
    const cx = this.canvas.width / 2;
    const cy = this.canvas.height / 2;
    this.kamera = new Kamera3D(-162.0, 30.0, 14.0, cx, cy);

    this.engine = new EngineSpacetime();

    // Setup Black Hole (Pusat Massa)
    this.blackhole = new ObjekMassa(
      "black hole",
      LabelObjekMasa.BlackHole,
      { x: 0.0, y: 0.0, z: 0.0 },
      { x: 0.0, y: 0.0, z: 0.0 },
      Konstanta.BH_MASS,
      40, // Radius Visual asli
      colors.hitamPekat,
    );
    this.engine.tambah_objek(this.blackhole);

    //  Setup Planet-Planet Pendamping
    // Setup Planet-Planet Pendamping dengan Kecepatan Orbit Stabil
    this.planets.push(
      buatOrbit(
        "default 1",
        LabelObjekMasa.Bintang,
        7.0,
        0.0,
        1.0,
        10,
        "#3b82f6",
      ),
    ); // Planet Biru (Di kanan, bergerak ke atas)
    this.planets.push(
      buatOrbit(
        "default 2",
        LabelObjekMasa.Bintang,
        -5.0,
        4.0,
        1.0,
        6,
        "#ef4444",
      ),
    ); // Planet Merah
    this.planets.push(
      buatOrbit(
        "default 3",
        LabelObjekMasa.Bintang,
        0.0,
        -8.0,
        3.0,
        12,
        "#22c55e",
      ),
    ); // Planet Hijau (Di bawah, bergerak ke kanan)

    // jalaakn saat pertama kali aja
    for (const p of this.planets) {
      this.engine.tambah_objek(p);
    }

    //Hubungkan Event Listener Interaksi Web
    this.initEvents();
  }

  private resizeCanvas(): void {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    if (this.kamera) {
      this.kamera.offset_x = this.canvas.width / 2;
      this.kamera.offset_y = this.canvas.height / 2;
    }
  }

  /**
   * Mengubah koordinat piksel mouse layar menjadi rentang data spasial (-14 sampai 14)
   * agar mekanisme penembakan photon akurat seperti pada batas sumbu Matplotlib asli.
   */
  private getMouseDataPos(e: MouseEvent): Vector2D {
    const rect = this.canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    // Skala koordinat data simulasi asli kalau di Matplotlib: X [-14, 14], Y [-9, 9]
    const xdata = (mx / this.canvas.width) * 28 - 14;
    const ydata = 9 - (my / this.canvas.height) * 18; // Dibalik karena sumbu Y web ke bawah
    return { x: xdata, y: ydata };
  }

  private initEvents(): void {
    window.addEventListener("resize", () => this.resizeCanvas());

    this.canvas.addEventListener("mousedown", (e) => {
      if (e.button === 1) {
        e.preventDefault(); // Mencegah mode auto-scroll browser aktif
      }

      this.drag = true;
      this.mouse_button = e.button; // 0: Kiri, 1: Tengah, 2: Kanan

      const dataPos = this.getMouseDataPos(e);
      this.prev_x = dataPos.x;
      this.prev_y = dataPos.y;

      // Klik kanan (button 2 di web) untuk menembak photon
      if (e.button === 2 && !this.photon_hidup) {
        e.preventDefault();
        this.tembak_photon(dataPos.x, dataPos.y);
      }
    });

    // Mencegah menu konteks klik kanan browser muncul mengganggu simulasi
    this.canvas.addEventListener("contextmenu", (e) => e.preventDefault());

    window.addEventListener("mouseup", () => {
      this.drag = false;
      this.mouse_button = null;
    });

    this.canvas.addEventListener("mousemove", (e) => {
      if (!this.drag) return;

      const dataPos = this.getMouseDataPos(e);
      const dx = dataPos.x - this.prev_x;
      const dy = dataPos.y - this.prev_y;

      if (this.mouse_button === 0) {
        // Klik Kiri: Rotasi Kamera
        this.kamera.azimuth += dx * 4.0;
        this.kamera.elevasi -= dy * 4.0;
      } else if (this.mouse_button === 1) {
        // Klik Tengah: Geser Panggung (Pan)
        // Mengonversi pergeseran data kembali ke piksel layar kamera
        this.kamera.offset_x += dx * (this.canvas.width / 28);
        this.kamera.offset_y -= dy * (this.canvas.height / 18);
      }

      this.prev_x = dataPos.x;
      this.prev_y = dataPos.y;
    });

    this.canvas.addEventListener("wheel", (e) => {
      if (e.deltaY < 0) {
        this.kamera.jarak *= 0.9; // Zoom In
      } else {
        this.kamera.jarak *= 1.1; // Zoom Out
      }
      // Pengganti np.clip(jarak, 4.0, 40.0)
      this.kamera.jarak = Math.max(4.0, Math.min(40.0, this.kamera.jarak));
    });

    window.addEventListener("keydown", (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "r") {
        const cx = this.canvas.width / 2;
        const cy = this.canvas.height / 2;
        this.kamera = new Kamera3D(-35.0, 22.0, 16.0, cx, cy);
      } else if (e.key.toLowerCase() === "p" && !this.photon_hidup) {
        this.tembak_photon(0.0, 0.0);
      } else if (e.key == "1") {
        this.lepaskanAsteroid();
      } else if (e.key === " ") {
        e.preventDefault();
        this.paused = !this.paused;
      }

      // Kendali manuver roket/photon 3D
      if (this.photon_hidup) {
        switch (e.key.toLowerCase()) {
          case "w":
            this.photon_vel.y += 0.06;
            break;
          case "s":
            this.photon_vel.y -= 0.06;
            break;
          case "a":
            this.photon_vel.x -= 0.06;
            break;
          case "d":
            this.photon_vel.x += 0.06;
            break;
          case "shift":
            this.photon_vel.z += 0.04;
            break;
          case "control":
            this.photon_vel.z -= 0.04;
            break;
        }
      }
    });
  }

  private update_physics(): void {
    const dt = Konstanta.DT_PLANET / Konstanta.SUB_STEPS;
    // Kalkulasi fisika micro-updates
    for (let step = 0; step < Konstanta.SUB_STEPS; step++) {
      // ------- Event Horizontal BlackHole ----------
      // Gunakan loop mundur agar aman saat menghapus elemen dari array (splice)
      for (let i = this.engine.objek_massa.length - 1; i >= 0; i--) {
        const obj = this.engine.objek_massa[i];
        if (obj === this.blackhole) continue;

        // if (obj.label === LabelObjekMasa.Asteroid) continue; // Sesama asteroid tidak tabrakan
        // Hitung jarak ke pusat gravitasi Gargantua
        const dx = obj.posisi.x - this.blackhole.posisi.x;
        const dy = obj.posisi.y - this.blackhole.posisi.y;
        const rMag = Math.sqrt(dx * dx + dy * dy);

        // jika masuk event horizon: sedot dan hapus planet dari simulasi
        if (rMag <= Konstanta.EVENT_HORIZON) {
          console.log(`Planet ${obj.name} terhisap masuk ke Event Horizon!`);

          // this.logPlanetMati.push({
          //   pesan: ,
          //   waktu: Date.now(),
          // });
          this.history.tambahLog(
            `💀 ${obj.name.toUpperCase()} terhisap`,
            obj.label,
          );

          // Hapus dari array engine
          this.engine.objek_massa.splice(i, 1);

          // Hapus juga dari array visual planets jika ada
          if (this.planets) {
            const planetIndex = this.planets.indexOf(obj);
            if (planetIndex !== -1) {
              this.planets.splice(planetIndex, 1);
            }
          }

          continue; // Hentikan kalkulasi untuk planet yang sudah musnah
        }

        // Semi-Implicit Euler Integration
        const force = this.engine.gravity_force(obj.posisi);
        obj.velocity.x += force.x * dt;
        obj.velocity.y += force.y * dt;
        obj.posisi.x += obj.velocity.x * dt;
        obj.posisi.y += obj.velocity.y * dt;
      }

      // ----- deteksi tabrakan antar objek (planet vs planet / asteroid) ---
      for (let i = this.engine.objek_massa.length - 1; i >= 0; i--) {
        const objA = this.engine.objek_massa[i];
        if (!objA || objA === this.blackhole) continue;

        for (let j = this.engine.objek_massa.length - 1; j >= 0; j--) {
          if (i === j) continue; // Jangan cek objek dengan dirinya sendiri
          const objB = this.engine.objek_massa[j];
          if (!objB || objB === this.blackhole) continue;

          // Hitung jarak 2D antara objA dan objB
          const dx = objA.posisi.x - objB.posisi.x;
          const dy = objA.posisi.y - objB.posisi.y;
          const jarakAntarObjek = Math.sqrt(dx * dx + dy * dy);

          // Jika dua objek saling menabrak
          if (jarakAntarObjek <= Konstanta.COLLISION_THRESHOLD) {
            let hitZ =
              this.engine.potential(objA.posisi.x, objA.posisi.y) *
              Konstanta.VISUAL_Z_SCALE;
            hitZ = Math.max(-4.0, hitZ);

            // Picu Ledakan di titik tabrakan
            this.buatLedakan(objA.posisi.x, objA.posisi.y, hitZ, objA.warna);

            // this.logs.push({
            //   pesan: `💥 ${objA.name} menabrak ${objB.name.toUpperCase()}`,
            //   waktu: Date.now(),
            // });
            this.history.tambahLog(
              `💥 ${objA.name} menabrak ${objB.name.toUpperCase()}`,
              objA.label,
            );

            // Hapus objek A yang hancur akibat tabrakan
            this.engine.objek_massa.splice(i, 1);
            if (this.planets) {
              const pIdx = this.planets.indexOf(objA);
              if (pIdx !== -1) this.planets.splice(pIdx, 1);
            }

            break; // Objek A sudah hancur, hentikan pengecekan objA dengan objB lainnya
          }
        }
      }
    }

    // Catat ekor (trail) HANYA untuk planet yang tersisa
    for (const obj of this.engine.objek_massa) {
      if (obj === this.blackhole) continue;

      // Hitung jarak ke Black Hole untuk visual efek
      const dx = obj.posisi.x - this.blackhole.posisi.x;
      const dy = obj.posisi.y - this.blackhole.posisi.y;
      const rMag = Math.sqrt(dx * dx + dy * dy);
      // Mengecilkan radius planet secara bertahap saat mendekati Event Horizon (kurang dari 2x radius BH)
      if (rMag < Konstanta.EVENT_HORIZON * 2.0) {
        obj.radius_visual = Math.max(1, obj.radius_visual * 0.95);
      }

      obj.trail.push({ ...obj.posisi });
      if (obj.trail.length > Konstanta.MAX_TRAIL) {
        obj.trail.shift();
      }
    }
  }

  public tembak_photon(target_x: number = 0.0, target_y: number = 0.0): void {
    const start_x = -12.0;
    const start_y = Math.max(-7.0, Math.min(7.0, target_y));
    const start_z = 0.0;
    this.photon_pos = { x: start_x, y: start_y, z: start_z };

    const dx = target_x - start_x;
    const dy = target_y - start_y;
    const dz = 0.0 - start_z;
    const len = Math.sqrt(dx * dx + dy * dy + dz * dz);

    let arah = { x: 0, y: 0, z: 0 };
    if (len > 0) {
      arah = { x: dx / len, y: dy / len, z: dz / len };
    }

    const speed = 0.18;
    this.photon_vel = {
      x: arah.x * speed,
      y: arah.y * speed,
      z: arah.z * speed,
    };
    this.photon_trail = [{ ...this.photon_pos }];
    this.photon_hidup = true;
  }

  private update_photon(): void {
    if (!this.photon_hidup) return;

    const force = this.engine.gravity_force_3d(this.photon_pos);
    this.photon_vel.x += force.x * Konstanta.DT_PHOTON;
    this.photon_vel.y += force.y * Konstanta.DT_PHOTON;
    this.photon_vel.z += force.z * Konstanta.DT_PHOTON;

    this.photon_pos.x += this.photon_vel.x;
    this.photon_pos.y += this.photon_vel.y;
    this.photon_pos.z += this.photon_vel.z;

    this.photon_trail.push({ ...this.photon_pos });
    if (this.photon_trail.length > 220) {
      this.photon_trail.shift();
    }

    const dx = this.photon_pos.x - this.blackhole.posisi.x;
    const dy = this.photon_pos.y - this.blackhole.posisi.y;
    const jarak_bh = Math.sqrt(dx * dx + dy * dy);

    // Hancur jika menabrak singularity atau terbang terlalu jauh ke luar angkasa
    const totalDist = Math.sqrt(
      this.photon_pos.x * this.photon_pos.x +
        this.photon_pos.y * this.photon_pos.y +
        this.photon_pos.z * this.photon_pos.z,
    );
    if (jarak_bh < 1.5 || totalDist > 25) {
      this.photon_hidup = false;
    }
  }

  public lepaskanAsteroid(): void {
    // Tentukan posisi acak di bagian atas grid
    const spawnX = (Math.random() - 0.5) * 12; // Rentang X: -6 s/d 6
    const spawnY = -8.0; // Muncul dari posisi Y atas

    // Hitung kecepatan awal agar meluncur ke arah pusat dengan dorongan tangensial
    const vx = (Math.random() - 0.5) * 1.5;
    const vy = 2.0 + Math.random() * 1.0; // Dorong ke bawah (menuju Gargantua)

    const namaAsteroid = `Ast-${this.asteroidCounter++}`;

    const asteroidBaru = buatAsteroid(namaAsteroid, spawnX, spawnY, vx, vy);

    // Daftarkan asteroid ke Physics Engine & Array Visual
    this.engine.tambah_objek(asteroidBaru);
    this.planets.push(asteroidBaru); // Dimasukkan ke array render agar otomatis digambar

    console.log(
      `☄️ ${namaAsteroid} berhasil dilepaskan di (${spawnX.toFixed(1)}, ${spawnY.toFixed(1)})`,
    );
  }
  // Method memicu percikan ledakan
  public buatLedakan(
    x: number,
    y: number,
    z: number,
    warnaObjek: string,
  ): void {
    const JUMLAH_PARTIKEL = 20;
    const DURATION = 0.05;
    const PALET_WARNA = [warnaObjek, "#ff5500", "#ffaa00", "#ffffff"]; // Kombinasi warna api/debu

    for (let i = 0; i < JUMLAH_PARTIKEL; i++) {
      // Arah percikan acak 360 derajat
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.5 + Math.random() * 3.5;

      this.listPartikel.push({
        posisi: { x, y, z },
        kecepatan: {
          x: Math.cos(angle) * speed,
          y: Math.sin(angle) * speed,
          z: (Math.random() - 0.5) * speed,
        },
        warna: PALET_WARNA[Math.floor(Math.random() * PALET_WARNA.length)],
        ukuran: 2 + Math.random() * 3,
        life: 1.0,
        decay: 0.02 + Math.random() * DURATION, // Bertahan DURATION s/d 1 detik
      });
    }
  }

  private render_grid(): void {
    const gridData = this.engine.generate_grid();

    this.ctx.strokeStyle = this.grid_color;
    this.ctx.lineWidth = 0.6;

    for (const line of gridData) {
      if (line.length < 2) continue;
      this.ctx.beginPath();
      const start = this.kamera.proyeksi(line[0]);
      this.ctx.moveTo(start.x, start.y);

      for (let i = 1; i < line.length; i++) {
        const pt = this.kamera.proyeksi(line[i]);
        this.ctx.lineTo(pt.x, pt.y);
      }
      this.ctx.stroke();
    }

    if (this.is_grid_label) {
      // Gambar Angka Koordinat di Persilangan Grid
      this.ctx.font = "9px monospace";
      this.ctx.fillStyle = "rgba(200, 220, 255, 0.65)"; // Warna teks transparan
      this.ctx.textAlign = "center";
      this.ctx.textBaseline = "middle";

      const renderedCoords = new Set<string>(); // Untuk mencegah angka digambar 2x di titik persilangan yang sama

      for (const line of gridData) {
        for (const point of line) {
          const wx = Math.round(point.x);
          const wy = Math.round(point.y);

          // Cek apakah posisi mendekati koordinat persilangan bulat
          const isExactIntersection =
            Math.abs(point.x - wx) < 0.1 && Math.abs(point.y - wy) < 0.1;

          // Tampilkan angka setiap kelipatan 2 unit (misal: -4, -2, 0, 2, 4) agar tidak terlalu sesak
          if (isExactIntersection && wx % 2 === 0 && wy % 2 === 0) {
            const key = `${wx},${wy}`;

            // Jika titik persilangan ini sudah diberi label, lewati
            if (renderedCoords.has(key)) continue;
            renderedCoords.add(key);

            // Proyeksikan posisi 3D titik tersebut menggunakan kamera Anda
            const screenPt = this.kamera.proyeksi(point);

            // Gambar label jika berada dalam batas canvas
            if (
              screenPt.x >= 0 &&
              screenPt.x <= this.canvas.width &&
              screenPt.y >= 0 &&
              screenPt.y <= this.canvas.height
            ) {
              this.ctx.fillText(key, screenPt.x, screenPt.y - 5);
            }
          }
        }
      }
    }
  }
  private render_blackhole(): void {
    const center2D = this.kamera.proyeksi({ x: 0, y: 0, z: 0 });
    const zoom = 16.0 / this.kamera.jarak;

    // Batas radius dasar Singularity (Shadow)
    const rInti = Math.max(0.1, 2.0 * zoom * 15);

    // Membuat cincin radiasi merah-oranye melingkar dengan pendaran halus
    const glowGrad = this.ctx.createRadialGradient(
      center2D.x,
      center2D.y,
      rInti * 0.7, // Mulai dari dalam batas rInti
      center2D.x,
      center2D.y,
      rInti * 2.5, // Batas luar pudar
    ); // Gradasi suhu kosmik (Inti panas putih -> merah dingglowGrad.addColorStop(0.0, `rgba(${colors.blackholeRingBase}, 0.95)`); // Merah terang
    glowGrad.addColorStop(0.35, colors.oranyeAkresi); // Oranye lembut
    glowGrad.addColorStop(1.0, "rgba(5, 5, 8, 0)"); // Gambar Piringan Gas Akresi Utama
    this.ctx.beginPath();
    this.ctx.arc(center2D.x, center2D.y, rInti * 2.5, 0, Math.PI * 2);
    this.ctx.fillStyle = glowGrad;
    this.ctx.fill(); // lensing effect (cincin photon relativistik)
    // inti singularity (black hole shadow)
    // Diletakkan paling atas untuk menutup pusat cahaya, menciptakan siluet bola hitam sempurna
    this.ctx.beginPath();
    this.ctx.arc(center2D.x, center2D.y, rInti, 0, Math.PI * 2);
    this.ctx.fillStyle = colors.hitamPekat;
    this.ctx.fill();
  }
  private render_planets(): void {
    for (const obj of this.planets) {
      //  Hitung kedalaman Z tepat di posisi planet saat ini
      let planetZ =
        this.engine.potential(obj.posisi.x, obj.posisi.y) *
        Konstanta.VISUAL_Z_SCALE;
      planetZ = Math.max(-4.0, planetZ); // Batasi kedalaman maksimum seperti pada grid

      // Proyeksi koordinat 3D ke 2D Canvas
      const pos2D = this.kamera.proyeksi({
        x: obj.posisi.x,
        y: obj.posisi.y,
        z: planetZ,
      });

      // Gambar ekor lintasan (trail)
      if (obj.trail.length > 1) {
        this.ctx.beginPath();
        for (let i = 0; i < obj.trail.length; i++) {
          // Disamakan Z-scale nya dengan grid agar garis trail menempel sempurna di lekukan
          let tZ =
            this.engine.potential(obj.trail[i].x, obj.trail[i].y) *
            Konstanta.VISUAL_Z_SCALE;
          tZ = Math.max(-4.0, tZ);

          const t2D = this.kamera.proyeksi({
            x: obj.trail[i].x,
            y: obj.trail[i].y,
            z: tZ,
          });

          if (i === 0) this.ctx.moveTo(t2D.x, t2D.y);
          else this.ctx.lineTo(t2D.x, t2D.y);
        }
        this.ctx.strokeStyle = obj.warna;
        this.ctx.lineWidth = 1.5;
        this.ctx.stroke();
      }

      // Gambar bola planet
      this.ctx.beginPath();
      this.ctx.arc(pos2D.x, pos2D.y, obj.radius_visual, 0, Math.PI * 2);
      this.ctx.fillStyle = obj.warna;
      this.ctx.fill();

      // Gambar Nama Planet di Atas Planet
      this.ctx.font = "bold 11px sans-serif";
      this.ctx.fillStyle = colors.putihSilau;
      this.ctx.textAlign = "center";
      this.ctx.textBaseline = "bottom";

      // Beri offset vertikal (-5px) dari batas atas radius planet
      const textY = pos2D.y - obj.radius_visual - 5;
      this.ctx.fillText(obj.name, pos2D.x, textY);
    }
  }

  private render_particles(): void {
    const dt = 0.016; // Asumsi delta time frame

    for (let i = this.listPartikel.length - 1; i >= 0; i--) {
      const p = this.listPartikel[i];

      // Update posisi partikel
      p.posisi.x += p.kecepatan.x * dt;
      p.posisi.y += p.kecepatan.y * dt;
      p.posisi.z += p.kecepatan.z * dt;

      // Kurangi usia partikel
      p.life -= p.decay;

      // Hapus jika partikel sudah mati
      if (p.life <= 0) {
        this.listPartikel.splice(i, 1);
        continue;
      }

      // Proyeksikan posisi 3D ke Canvas 2D
      const pos2D = this.kamera.proyeksi(p.posisi);

      // Gambar percikan cahaya
      this.ctx.save();
      this.ctx.beginPath();
      this.ctx.arc(pos2D.x, pos2D.y, p.ukuran * p.life, 0, Math.PI * 2);
      this.ctx.fillStyle = p.warna;
      this.ctx.globalAlpha = p.life; // Efek memudar (fade out)
      this.ctx.fill();
      this.ctx.restore();
    }
  }
  private render_photon(): void {
    if (!this.photon_hidup) return;

    // Draw Lintasan photon 3D
    if (this.photon_trail.length > 2) {
      this.ctx.beginPath();
      const startTrail = this.kamera.proyeksi(this.photon_trail[0]);
      this.ctx.moveTo(startTrail.x, startTrail.y);

      for (let i = 1; i < this.photon_trail.length; i++) {
        const pt = this.kamera.proyeksi(this.photon_trail[i]);
        this.ctx.lineTo(pt.x, pt.y);
      }
      this.ctx.strokeStyle = colors.kuningBintang; // default
      this.ctx.globalAlpha = 0.5;
      this.ctx.lineWidth = 1.0;
      this.ctx.stroke();
      this.ctx.globalAlpha = 1.0;
    }

    // Draw Partikel photon
    const screenPos = this.kamera.proyeksi(this.photon_pos);
    this.ctx.beginPath();
    this.ctx.arc(screenPos.x, screenPos.y, 2.5, 0, Math.PI * 2);
    this.ctx.fillStyle = this.photon_curr_color;
    this.ctx.fill();
  }

  private render_hud(): void {
    this.ctx.save(); // Wajib agar state HUD tidak mengganggu / terganggu render lain

    const total = this.riwayat_fps.reduce((a, b) => a + b, 0);
    const rata_fps = this.riwayat_fps.length
      ? total / this.riwayat_fps.length
      : 0;
    const energi = this.engine.total_energi();
    const status = this.photon_hidup ? "HIDUP" : "MATI";

    // render hud utama (sebelah kiri atas)
    this.ctx.fillStyle = colors.putihPudar;
    this.ctx.font = "14px monospace";
    this.ctx.textAlign = "left";
    this.ctx.textBaseline = "top";

    const lines = [
      `Azimuth:${this.kamera.azimuth.toFixed(0)} Elevasi:${this.kamera.elevasi.toFixed(0)} Z:${this.kamera.jarak.toFixed(1)}`,
      `FPS:${rata_fps.toFixed(0)} Planet:${this.planets.length}`,
      `photon ${status} (${this.photon_pos.x.toFixed(1)},${this.photon_pos.y.toFixed(1)},${this.photon_pos.z.toFixed(1)})`,
      `KE:${energi.kinetic.toFixed(1)} PE:${energi.potential.toFixed(1)} TE:${energi.total.toFixed(1)}`,
    ];

    if (this.paused) {
      lines.push("", "PAUSED");
    }

    let currentY = 20;
    for (const line of lines) {
      this.ctx.fillText(line, 20, currentY);
      currentY += 22;
    }

    //  render notifikasi planet mati (sebelah kanan atas) ---
    const sekarang = Date.now();
    const DURASI_TAMPIL_MS = 4000;
    // Bersihkan log yang sudah lewat durasi
    // this.history.historyList = this.history.historyList.filter(
    //   (log) => sekarang - log.waktu < DURASI_TAMPIL_MS,
    // );
    const log = this.history.getNewLog();

    if (log && log.createdAt) {
      const sisaWaktu = DURASI_TAMPIL_MS - (sekarang - log.createdAt);

      // Hanya render jika belum lewat 4 detik (Tanpa menghapus isi array)
      if (sisaWaktu > 0) {
        this.ctx.textAlign = "right";
        let rightY = 20;

        const alpha = Math.min(1, sisaWaktu / 1000);

        this.ctx.fillStyle = `rgba(239, 68, 68, ${alpha})`;
        this.ctx.font = "bold 13px monospace";
        this.ctx.fillText(log.pesan, this.canvas.width - 20, rightY);

        rightY += 22;
      }
    }

    this.ctx.restore(); // Kembalikan kondisi asli canvas
  }
  /**
   * Core Engine Loop (Menggantikan FuncAnimation Matplotlib)
   */
  public loop = (): void => {
    // delta time awal frame
    const now = performance.now();
    // Batasi dt maksimal 0.1 detik agar saat perpindahan tab simulasi tidak meledak/meloncat
    const dt = Math.min((now - this.waktu_sebelumnya) / 1000, 0.1);
    this.waktu_sebelumnya = now;
    if (!this.paused) {
      this.frame_count++;
      this.update_physics();
      this.update_photon();
    }

    // Clear background canvas ke warna gelap ruang angkasa asli
    this.ctx.fillStyle = colors.backgroundSpace;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Jalankan seluruh modul gambar layer demi layer
    this.render_grid();
    this.render_blackhole();
    this.render_planets();
    this.render_particles();
    this.render_photon();
    this.render_hud();

    if (dt > 0) {
      this.riwayat_fps.push(1.0 / dt);
      if (this.riwayat_fps.length > 30) {
        this.riwayat_fps.shift();
      }
    }

    // Ulangi frame berikutnya secara rekursif
    requestAnimationFrame(this.loop);
  };

  // ------------- Helper Function --------------
  // Tambah Planet Baru
  public tambahPlanet(planet: ObjekMassa): void {
    this.planets.push(planet);

    // Masukkan ke engine agar ikut menghitung & dipengaruhi gravitasi
    if (!this.engine.objek_massa.includes(planet)) {
      this.engine.objek_massa.push(planet);
    }
  }

  /*
   * deleted spesifik planet
   */
  public deletedPlanet(planet_name: String): void {
    this.planets = this.planets.filter(
      (p) => p.name.toLowerCase() !== planet_name,
    );

    // bersihkan di objeck masa juga
    this.engine.objek_massa = this.engine.objek_massa.filter(
      (obj) => obj.name.toLowerCase() !== planet_name,
    );
  }

  // Tambah photon / Tembakan Baru
  // public tambahphoton(photon: ObjekMassa): void {
  //   this.photons.push(photon);
  // }

  // Hapus Semua Planet (Reset)
  public resetSimulasi(): void {
    this.planets = [];
    // this.photons = [];
    // Sisakan hanya Black Hole di dalam engine
    this.engine.objek_massa = [this.blackhole];
  }
}
