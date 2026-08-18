import type { Vector2D, Vector3D } from "./types";
import { colors, Konstanta, LabelObjekMasa, ObjekMassa } from "./types";
import { EngineSpacetime } from "./engineSpace";
import { Kamera3D } from "./kamera";

export class Renderer {
  private kamera: Kamera3D;
  private engine: EngineSpacetime;
  private paused: boolean = false;
  private frame_count: number = 0;
  private riwayat_fps: number[] = [];
  private waktu_sebelumnya: number = performance.now();

  private blackhole: ObjekMassa;
  private planets: ObjekMassa[] = [];

  // PROTON 3D state
  private proton_pos: Vector3D = { x: 0, y: 0, z: 0 };
  private proton_vel: Vector3D = { x: 0, y: 0, z: 0 };
  private proton_trail: Vector3D[] = [];
  private proton_hidup: boolean = false;

  // Input state
  private drag: boolean = false;
  private mouse_button: number | null = null;
  private prev_x: number = 0;
  private prev_y: number = 0;

  constructor(
    private canvas: HTMLCanvasElement,
    private ctx: CanvasRenderingContext2D,
  ) {
    // Paskan ukuran canvas ke ukuran window layar penuh
    this.resizeCanvas();

    // Inisialisasi Kamera & Engine
    const cx = this.canvas.width / 2;
    const cy = this.canvas.height / 2;
    this.kamera = new Kamera3D(-35.0, 22.0, 16.0, cx, cy);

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
    this.planets = [
      new ObjekMassa(
        "1",
        LabelObjekMasa.Bintang,
        { x: 8.0, y: 3.0, z: 0.0 },
        { x: 0.02, y: -0.05, z: 0.0 },
        2.0,
        12,
        "#3b82f6",
      ),
      new ObjekMassa(
        "2",
        LabelObjekMasa.Bintang,
        { x: -6.0, y: 7.0, z: 0.0 },
        { x: 0.05, y: 0.02, z: 0.0 },
        1.5,
        9,
        "#ef4444",
      ),
      new ObjekMassa(
        "3",
        LabelObjekMasa.Bintang,
        { x: 0.0, y: -8.0, z: 0.0 },
        { x: 0.04, y: 0.0, z: 0.0 },
        1.2,
        8,
        "#22c55e",
      ),
    ];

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
   * agar mekanisme penembakan proton akurat seperti pada batas sumbu Matplotlib asli.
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

      // Klik kanan (button 2 di web) untuk menembak proton
      if (e.button === 2 && !this.proton_hidup) {
        e.preventDefault();
        this.tembak_proton(dataPos.x, dataPos.y);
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

    window.addEventListener("keydown", (e) => {
      if (e.key.toLowerCase() === "r") {
        const cx = this.canvas.width / 2;
        const cy = this.canvas.height / 2;
        this.kamera = new Kamera3D(-35.0, 22.0, 16.0, cx, cy);
      } else if (e.key.toLowerCase() === "p" && !this.proton_hidup) {
        this.tembak_proton(0.0, 0.0);
      } else if (e.key === " ") {
        e.preventDefault();
        this.paused = !this.paused;
      }

      // Kendali manuver roket/proton 3D
      if (this.proton_hidup) {
        switch (e.key.toLowerCase()) {
          case "w":
            this.proton_vel.y += 0.06;
            break;
          case "s":
            this.proton_vel.y -= 0.06;
            break;
          case "a":
            this.proton_vel.x -= 0.06;
            break;
          case "d":
            this.proton_vel.x += 0.06;
            break;
          case "shift":
            this.proton_vel.z += 0.04;
            break;
          case "control":
            this.proton_vel.z -= 0.04;
            break;
        }
      }
    });
  }

  private update_physics(): void {
    for (const obj of this.engine.objek_massa) {
      if (obj === this.blackhole) continue;

      // Hitung jarak ke pusat gravitasi Gargantua
      const dx = obj.posisi.x - this.blackhole.posisi.x;
      const dy = obj.posisi.y - this.blackhole.posisi.y;
      const rMag = Math.sqrt(dx * dx + dy * dy);

      if (rMag < 1.5) continue; // Event Horizon Capture Zone

      const force = this.engine.gravity_force(obj.posisi);
      obj.velocity.x += force.x * Konstanta.DT_PLANET;
      obj.velocity.y += force.y * Konstanta.DT_PLANET;

      obj.posisi.x += obj.velocity.x;
      obj.posisi.y += obj.velocity.y;

      obj.trail.push({ ...obj.posisi });
      if (obj.trail.length > Konstanta.MAX_TRAIL) {
        obj.trail.shift();
      }
    }
  }

  private tembak_proton(target_x: number = 0.0, target_y: number = 0.0): void {
    const start_x = -12.0;
    const start_y = Math.max(-7.0, Math.min(7.0, target_y));
    const start_z = 0.0;
    this.proton_pos = { x: start_x, y: start_y, z: start_z };

    const dx = target_x - start_x;
    const dy = target_y - start_y;
    const dz = 0.0 - start_z;
    const len = Math.sqrt(dx * dx + dy * dy + dz * dz);

    let arah = { x: 0, y: 0, z: 0 };
    if (len > 0) {
      arah = { x: dx / len, y: dy / len, z: dz / len };
    }

    const speed = 0.38;
    this.proton_vel = {
      x: arah.x * speed,
      y: arah.y * speed,
      z: arah.z * speed,
    };
    this.proton_trail = [{ ...this.proton_pos }];
    this.proton_hidup = true;
  }

  private update_proton(): void {
    if (!this.proton_hidup) return;

    const force = this.engine.gravity_force_3d(this.proton_pos);
    this.proton_vel.x += force.x * Konstanta.DT_PROTON;
    this.proton_vel.y += force.y * Konstanta.DT_PROTON;
    this.proton_vel.z += force.z * Konstanta.DT_PROTON;

    this.proton_pos.x += this.proton_vel.x;
    this.proton_pos.y += this.proton_vel.y;
    this.proton_pos.z += this.proton_vel.z;

    this.proton_trail.push({ ...this.proton_pos });
    if (this.proton_trail.length > 220) {
      this.proton_trail.shift();
    }

    const dx = this.proton_pos.x - this.blackhole.posisi.x;
    const dy = this.proton_pos.y - this.blackhole.posisi.y;
    const jarak_bh = Math.sqrt(dx * dx + dy * dy);

    // Hancur jika menabrak singularity atau terbang terlalu jauh ke luar angkasa
    const totalDist = Math.sqrt(
      this.proton_pos.x * this.proton_pos.x +
        this.proton_pos.y * this.proton_pos.y +
        this.proton_pos.z * this.proton_pos.z,
    );
    if (jarak_bh < 1.5 || totalDist > 25) {
      this.proton_hidup = false;
    }
  }

  // --- METHODS UNTUK DRAWING / CANVAS RENDERING ---

  private render_grid(): void {
    const gridData = this.engine.generate_grid();
    this.ctx.strokeStyle = colors.planetBlue;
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
  }

  private render_blackhole(): void {
    const center2D = this.kamera.proyeksi({ x: 0, y: 0, z: 0 });
    const zoom = 16.0 / this.kamera.jarak;

    // Batas radius dasar Singularity (Shadow)
    const rInti = Math.max(0.1, 2.0 * zoom * 15);

    // MULTI-LAYER & DOPPLER GLOW
    // Kita geser pusat gradasi (x - rInti*0.4) ke kiri untuk efek Doppler Boosting (kiri terang, kanan redup)
    const glowGrad = this.ctx.createRadialGradient(
      center2D.x - rInti * 0.4,
      center2D.y,
      rInti * 0.2, // Pusat terang bergeser
      center2D.x,
      center2D.y,
      rInti * 4.5, // Batas luar aura pudar
    );

    // Gradasi suhu kosmik (Inti panas putih -> merah dingin di luar)
    glowGrad.addColorStop(0.0, colors.putihSilau); // Putih Silau (Sangat Panas) - Tanpa/100% Alpha
    glowGrad.addColorStop(0.1, colors.kuningBintang); // Kuning Bintang - Alpha 80% (CC)
    glowGrad.addColorStop(0.25, colors.oranyeAkresi); // Oranye Akresi - Alpha 40% (66)
    glowGrad.addColorStop(0.5, colors.merahNebula); // Merah Nebula - Alpha 15% (26)
    glowGrad.addColorStop(1.0, "#05050800"); // Melebur dengan ruang angkasa - Alpha 0% (00)

    // Gambar Piringan Gas Akresi Utama
    this.ctx.beginPath();
    this.ctx.arc(center2D.x, center2D.y, rInti * 4.5, 0, Math.PI * 2);
    this.ctx.fillStyle = glowGrad;
    this.ctx.fill();

    // LENSING EFFECT (CINCIN FOTON RELATIVISTIK)
    // Menggambar distorsi cincin cahaya tipis melingkar akibat tekukan gravitasi ekstrem
    this.ctx.save();
    this.ctx.beginPath();
    // Gunakan arc dengan sedikit modifikasi skala elips horizontal
    this.ctx.arc(center2D.x, center2D.y, rInti * 1.35, 0, Math.PI * 2);

    // Efek neon menyala tipis menggunakan shadow bawaan Canvas (sangat ringan jika radius kecil)
    const pulse = Math.sin(this.frame_count * 0.04);
    this.ctx.shadowBlur = 15 + pulse * 5;
    this.ctx.shadowColor = "rgba(255, 140, 50, 0.9)";

    this.ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
    this.ctx.lineWidth = 2.5;
    this.ctx.stroke();
    this.ctx.restore(); // Reset shadow agar tidak merembet ke objek lain

    // INTI SINGULARITY (BLACK HOLE SHADOW)
    // Diletakkan paling atas untuk menutup pusat cahaya, menciptakan siluet bola hitam sempurna
    this.ctx.beginPath();
    this.ctx.arc(center2D.x, center2D.y, rInti, 0, Math.PI * 2);
    this.ctx.fillStyle = colors.hitamPekat;
    this.ctx.fill();
  }

  private render_planets(): void {
    for (const planet of this.planets) {
      const pz = this.engine.potential(planet.posisi.x, planet.posisi.y);
      const screenPos = this.kamera.proyeksi({
        x: planet.posisi.x,
        y: planet.posisi.y,
        z: pz,
      });

      // Draw Ekor Trail Planet
      if (planet.trail.length > 2) {
        this.ctx.beginPath();
        const startTrail = this.kamera.proyeksi({
          x: planet.trail[0].x,
          y: planet.trail[0].y,
          z: this.engine.potential(planet.trail[0].x, planet.trail[0].y),
        });
        this.ctx.moveTo(startTrail.x, startTrail.y);

        for (let i = 1; i < planet.trail.length; i++) {
          const zNode = this.engine.potential(
            planet.trail[i].x,
            planet.trail[i].y,
          );
          const pt = this.kamera.proyeksi({
            x: planet.trail[i].x,
            y: planet.trail[i].y,
            z: zNode,
          });
          this.ctx.lineTo(pt.x, pt.y);
        }
        this.ctx.strokeStyle = planet.warna;
        this.ctx.globalAlpha = 0.25;
        this.ctx.lineWidth = 0.8;
        this.ctx.stroke();
        this.ctx.globalAlpha = 1.0; // Reset alpha
      }

      // Draw Bola Planet
      this.ctx.beginPath();
      this.ctx.arc(
        screenPos.x,
        screenPos.y,
        planet.radius_visual / 2,
        0,
        Math.PI * 2,
      );
      this.ctx.fillStyle = planet.warna;
      this.ctx.fill();
    }
  }

  private render_proton(): void {
    if (!this.proton_hidup) return;

    // Draw Lintasan Proton 3D
    if (this.proton_trail.length > 2) {
      this.ctx.beginPath();
      const startTrail = this.kamera.proyeksi(this.proton_trail[0]);
      this.ctx.moveTo(startTrail.x, startTrail.y);

      for (let i = 1; i < this.proton_trail.length; i++) {
        const pt = this.kamera.proyeksi(this.proton_trail[i]);
        this.ctx.lineTo(pt.x, pt.y);
      }
      this.ctx.strokeStyle = colors.kuningBintang; // default
      this.ctx.globalAlpha = 0.5;
      this.ctx.lineWidth = 1.0;
      this.ctx.stroke();
      this.ctx.globalAlpha = 1.0;
    }

    // Draw Partikel Proton
    const screenPos = this.kamera.proyeksi(this.proton_pos);
    this.ctx.beginPath();
    this.ctx.arc(screenPos.x, screenPos.y, 2.5, 0, Math.PI * 2);
    this.ctx.fillStyle = "#00ffff";
    this.ctx.fill();
  }

  private render_hud(): void {
    const total = this.riwayat_fps.reduce((a, b) => a + b, 0);
    const rata_fps = this.riwayat_fps.length
      ? total / this.riwayat_fps.length
      : 0;
    const energi = this.engine.total_energi();
    const status = this.proton_hidup ? "HIDUP" : "MATI";

    this.ctx.fillStyle = colors.putihPudar;
    this.ctx.font = "14px monospace";

    const lines = [
      `Az:${this.kamera.azimuth.toFixed(0)} El:${this.kamera.elevasi.toFixed(0)} Z:${this.kamera.jarak.toFixed(1)}`,
      `FPS:${rata_fps.toFixed(0)} Planet:${this.planets.length}`,
      `Proton ${status} (${this.proton_pos.x.toFixed(1)},${this.proton_pos.y.toFixed(1)},${this.proton_pos.z.toFixed(1)})`,
      `KE:${energi.kinetic.toFixed(1)} PE:${energi.potential.toFixed(1)} TE:${energi.total.toFixed(1)}`,
    ];

    if (this.paused) {
      lines.push("", "PAUSED");
    }

    let currentY = 40;
    for (const line of lines) {
      this.ctx.fillText(line, 30, currentY);
      currentY += 22; // Baris baru bertingkat ke bawah
    }
  }

  public tambahPlanet(planetBaru: ObjekMassa): void {
    // Masukkan ke array lokal Renderer (untuk keperluan HUD / iterasi render)
    this.planets.push(planetBaru);

    //  Daftarkan ke Engine Spacetime (agar kena gaya gravitasi di update_physics)
    this.engine.tambah_objek(planetBaru);
  }

  // Method helper jika ingin memasukkan banyak planet sekaligus di awal
  public setPlanets(daftarPlanet: ObjekMassa[]): void {
    daftarPlanet.forEach((p) => this.tambahPlanet(p));
  }
  /**
   * Core Engine Loop (Menggantikan FuncAnimation Matplotlib)
   */
  public loop = (): void => {
    // Clear background canvas ke warna gelap ruang angkasa asli
    this.ctx.fillStyle = colors.backgroundSpace;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    if (!this.paused) {
      this.frame_count++;
      this.update_physics();
      this.update_proton();
    }

    // Jalankan seluruh modul gambar layer demi layer
    this.render_grid();
    this.render_blackhole();
    this.render_planets();
    this.render_proton();
    this.render_hud();

    // Perhitungan Akurasi Waktu Delta FPS
    const now = performance.now();
    const dt = (now - this.waktu_sebelumnya) / 1000; // Ubah milidetik ke detik
    this.waktu_sebelumnya = now;

    if (dt > 0) {
      this.riwayat_fps.push(1.0 / dt);
      if (this.riwayat_fps.length > 30) {
        this.riwayat_fps.shift();
      }
    }

    // Ulangi frame berikutnya secara rekursif
    requestAnimationFrame(this.loop);
  };
}
