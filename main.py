import math
import time

from typing import List
from dataclasses import dataclass, field

import matplotlib
import matplotlib.animation as animation
import matplotlib.pyplot as plt
import numpy


from matplotlib.backend_bases import KeyEvent, MouseEvent

# circle untuk black bool
from matplotlib.patches import Circle


matplotlib.use("TkAgg")


class Konstata:
    # gravitasi
    G: float = 1.0  # di sini hanya 1 aja , jadi lebih mudah di visualisasiakn , lebih stabil, gak perlu skala astronomi yg gila gilaan
    # sebenarnya untuk mencari gravitasi : g  = 6.667 X 10^-n

    GRID_RANGE: int = 14       # luasp space stant , nilai sumbu X dan Y , atau area simulasi
    GRID_LINES: int = 34      # jumlah garis garis
    GRID_POINT: int = 90

    FPS: int = 16

    # setiap mash objeck
    BH_MASS: float = 18.0

    # delta time
    DT_PLANET: float = 0.002
    DT_PROTON: float = 0.008

    # batas panjang dari garis trail
    MAX_TRAIL: int = 300


@dataclass
class ObjeckMassa:
    """
    metadata setiap objek
    setiap objeck pasti memiliki masa , seperti plannet , black hole"""
    posisi: numpy.ndarray
    velocity: numpy.ndarray
    massa: float
    radius_visual: float
    warna: str  # agar beda dari setiap object
    # jejak perputaran atau rotasinya
    trail: list = field(default_factory=list)


@dataclass
class Kamera3D:
    # azimuth rotation
    # membuat rotasi Horizontal kamera , ibarat memutar kamera dari kiri ke kanan
    azimuth: float = -35.0
    elevasi: float = 22.0
    jarak: float = 16.0
    offset_x: float = 0.0
    offset_y: float = 0.0

    def proyeksi(self, titik_3d: numpy.ndarray):
        if len(titik_3d) == 0:
            return numpy.array([]), numpy.array([])

        x, y, z = titik_3d[:, 0], titik_3d[:, 1], titik_3d[:, 2]
        az = math.radians(self.azimuth)
        el = math.radians(self.elevasi)
        cos_az, sin_az = math.cos(az), math.sin(az)
        cos_el, sin_el = math.cos(el), math.sin(el)

        x1 = x * cos_az - y * sin_az
        y1 = x * sin_az + y * cos_az
        y2 = y1 * sin_el + z * cos_el

        depth = self.jarak - y1 * cos_el + z * sin_el
        depth = numpy.clip(depth, 0.2, None)

        scale = self.jarak / depth

        sx = x1 * scale + self.offset_x
        sy = y2 * scale + self.offset_y

        return sx, sy


class EngineSpacetime:
    """hitung semua fisika di sini"""

    def __init__(self):
        # planet , black hole , dan objek lain , simpan dalam list karena iterasi seluruh Objek
        # - hitung gravitasi
        # - hitung energi
        # - hitung interasik antar objek atau benda
        self.objek_massa: list[ObjeckMassa] = []

    def tambah_objek(self, obj: ObjeckMassa):
        self.objek_massa.append(obj)

    def potensial(self, x: float, y: float):
        """ menghitung energi potencial"""
        z = 0.0
        for obj in self.objek_massa:
            dx = x - obj.posisi[0]
            dy = y - obj.posisi[1]
            r = math.sqrt(dx * dx + dy * dy + 0.35)
            z += -(Konstata.G * obj.massa) / r
        return z

    def potensial_batch(self, posisi: numpy.ndarray):
        z = numpy.zeros(len(posisi))
        for obj in self.objek_massa:
            dx = posisi[:, 0] - obj.posisi[0]
            dy = posisi[:, 1] - obj.posisi[1]
            r = numpy.sqrt(dx * dx + dy * dy + 0.35)
            z += -(Konstata.G * obj.massa) / r
        return z

    def gravity_force(self, posisi) -> numpy.ndarray:
        """kekuatan dari si gravitasi"""
        total = numpy.zeros(2)  # nilai arr kosong 2
        for obj in self.objek_massa:
            direction = obj.posisi - posisi
            dist = numpy.linalg.norm(direction) + 0.15
            total += direction / dist * (Konstata.G * obj.massa) / (dist**2)
        return total

    def gravity_force_3d(self, posisi_3d: numpy.ndarray):
        """buat dalam bentuk 3D"""
        total = numpy.zeros(3)  # nilai array kosong 3
        for obj in self.objek_massa:
            obj_pos = numpy.array([obj.posisi[0], obj.posisi[1], 0.0])
            direction = obj_pos - posisi_3d
            dist = numpy.linalg.norm(direction) + 0.15
            total += direction / dist * (Konstata.G * obj.massa) / (dist**2)
        return total

    def generate_grid(self):
        """"""
        range_grid = Konstata.GRID_RANGE
        garis = Konstata.GRID_LINES
        titik = Konstata.GRID_POINT
        vals = numpy.linspace(-range_grid, range_grid, garis)
        space = numpy.linspace(-range_grid, range_grid, titik)
        semua = []

        for c in vals:
            line = numpy.full((titik + 1, 3), numpy.nan)
            line[:-1, 0] = space
            line[:-1, 1] = c
            line[:-1, 2] = self.potensial_batch(line[:-1, :2])
            semua.append(line)
        for c in vals:
            line = numpy.full((titik + 1, 3), numpy.nan)
            line[:-1, 0] = c
            line[:-1, 1] = space
            line[:-1, 2] = self.potensial_batch(line[:-1, :2])
            semua.append(line)
        return numpy.vstack(semua)

    def total_energi(self):
        ke, pe = 0.0, 0.0
        for obj in self.objek_massa:
            ke += 0.5 * obj.massa * numpy.dot(obj.velocity, obj.velocity)
            for other in self.objek_massa:
                # jika objek planet atau si proton , maka jalanakan aja
                if other is obj:
                    continue
                # radius dari setiap planet
                r = numpy.linalg.norm(obj.posisi - other.posisi) + 0.15
                pe += -0.5 * Konstata.G * obj.massa * other.massa / r
        return ke, pe, ke + pe


class Rendering:
    """Gambar Black bool nya"""

    def __init__(self):
        self.kamera = Kamera3D()
        self.engine = EngineSpacetime()
        self.paused = False
        self.frame_count = 0
        self.riwayat_fps: list[float] = []
        self.waktu_sebelumnya = time.perf_counter()

        # simulasikan black hole nya , di tengah tengah aja"""
        self.black_hole = ObjeckMassa(
            posisi=numpy.array([0.0, 0.0]),
            velocity=numpy.array([0.0, 0.0]),  # stabil aja di tengah
            massa=Konstata.BH_MASS,
            radius_visual=40,
            warna="#000000"
        )

        self.engine.tambah_objek(self.black_hole)

        self.planets: list[ObjeckMassa] = [
            ObjeckMassa(
                posisi=numpy.array([8.0, 3.0]),       # Posisi disesuaikan
                velocity=numpy.array([0.02, -0.05]),  # Kecepatan diperkecil
                massa=2.0,
                radius_visual=12,
                warna="#3b82f6",
            ),
            ObjeckMassa(
                posisi=numpy.array([-6.0, 7.0]),      # Posisi disesuaikan
                velocity=numpy.array([0.05, 0.02]),   # Kecepatan diperkecil
                massa=1.5,
                radius_visual=9,
                warna="#ef4444",
            ),
            ObjeckMassa(
                posisi=numpy.array([0.0, -8.0]),
                velocity=numpy.array([0.04, 0.0]),    # Kecepatan diperkecil
                massa=1.2,
                radius_visual=8,
                warna="#22c55e",
            ),
        ]

        for p in self.planets:
            self.engine.tambah_objek(p)

        # simulasi proton di tembak dari tepi
        self.proton_pos = numpy.zeros(3)
        self.proton_vel = numpy.zeros(3)
        self.proton_trail: list[numpy.ndarray] = []
        self.proton_hidup = False

        self.fig, self.ax = plt.subplots(figsize=(14, 9))
        self.fig.patch.set_facecolor("#050508")
        self.ax.set_facecolor("#050508")
        # Rentang sumbu dibuat simetris dari -14 sampai 14
        self.ax.set_xlim(-Konstata.GRID_RANGE, Konstata.GRID_RANGE)
        self.ax.set_ylim(-9, 9)
        self.ax.set_aspect("equal")
        self.ax.axis("off")  # drag dengan mouse nanti

        self.grid_plot, = self.ax.plot(
            [], [], color="#26263a", linewidth=0.6, alpha=0.45, zorder=1)

        self.bh_shadow = Circle((0, 0), 0, color="#000000", zorder=20)
        self.ax.add_patch(self.bh_shadow)
        self.eh_ring = Circle(
            (0, 0), 0, fill=False, edgecolor="#ff3333", linewidth=1.5, alpha=0.5, zorder=21)
        self.ax.add_patch(self.eh_ring)
        self.bh_glow = Circle((0, 0), 0, color="#ff4444",
                              alpha=0.08, zorder=16)
        self.ax.add_patch(self.bh_glow)

        self.planet_plots = []
        self.planet_trail_plots = []
        for p in self.planets:
            pl, = self.ax.plot(
                [], [], marker="o", markersize=p.radius_visual, color=p.warna, zorder=15)
            self.planet_plots.append(pl)
            tl, = self.ax.plot([], [], linewidth=0.8,
                               color=p.warna, alpha=0.25, zorder=8)
            self.planet_trail_plots.append(tl)

        self.proton_plot, = self.ax.plot(
            [], [], marker="o", markersize=5, color="#00ffff", zorder=18)
        self.proton_trail_plot, = self.ax.plot(
            [], [], linewidth=1.0, color="#00ffff", alpha=0.5, zorder=12)

        self.info_text = self.ax.text(-13.4, -8.3, "", color="#d4d4d8",
                                      fontsize=10, fontfamily="monospace", zorder=30)

        # semacam inumpyut
        self.drag = False
        self.mouse_button = None
        self.prev_x = 0
        self.prev_y = 0

        self.fig.canvas.mpl_connect("button_press_event", self.mouse_press)
        self.fig.canvas.mpl_connect("button_release_event", self.mouse_release)
        self.fig.canvas.mpl_connect("motion_notify_event", self.mouse_move)
        self.fig.canvas.mpl_connect("scroll_event", self.scroll)
        self.fig.canvas.mpl_connect("key_press_event", self.key_press)

        # ANIMATION
        self.anim = animation.FuncAnimation(
            self.fig, self.loop, interval=Konstata.FPS, blit=False)

    def mouse_press(self, event: MouseEvent):
        if event.inaxes != self.ax:
            return
        self.drag = True
        self.mouse_button = event.button
        self.prev_x = event.xdata
        self.prev_y = event.ydata
        if event.button == 3 and not self.proton_hidup:
            self.tembak_proton(event.xdata, event.ydata)

    def mouse_release(self, event: MouseEvent):
        self.drag = False

    def mouse_move(self, event: MouseEvent):
        if not self.drag or event.inaxes != self.ax:
            return
        dx = event.xdata - self.prev_x
        dy = event.ydata - self.prev_y

        # fungsi click kiri (1) dan kanan (2)
        if self.mouse_button == 1:
            self.kamera.azimuth += dx * 4.0
            self.kamera.elevasi -= dy * 4.0
        elif self.mouse_button == 2:
            self.kamera.offset_x += dx
            self.kamera.offset_y += dy
        self.prev_x = event.xdata
        self.prev_y = event.ydata

    def scroll(self, event: MouseEvent):
        if event.step > 0:
            self.kamera.jarak *= 0.9
        else:
            self.kamera.jarak *= 1.1
        self.kamera.jarak = numpy.clip(self.kamera.jarak, 4.0, 40.0)

    def key_press(self, event: KeyEvent):
        if event.key in ['q', 'Q']:
            plt.close()
        elif event.key in ["r", "R"]:
            self.kamera = Kamera3D()  # set ulang
        elif event.key in ["p", "P"] and not self.proton_hidup:
            self.tembak_proton(0.0, 0.0)
        elif event.key == " ":
            self.paused = not self.paused
        elif event.key == "w" and self.proton_hidup:
            self.proton_vel[1] += 0.06
        elif event.key == "s" and self.proton_hidup:
            self.proton_vel[1] -= 0.06
        elif event.key == "a" and self.proton_hidup:
            self.proton_vel[0] -= 0.06
        elif event.key == "d" and self.proton_hidup:
            self.proton_vel[0] += 0.06
        elif event.key == "shift" and self.proton_hidup:
            self.proton_vel[2] += 0.04
        elif event.key == "control" and self.proton_hidup:
            self.proton_vel[2] -= 0.04

    def update_physics(self):
        for obj in self.engine.objek_massa:
            if obj is self.black_hole:
                continue
            if numpy.linalg.norm(obj.posisi - self.black_hole.posisi) < 1.5:
                continue
            # membuat agak sedikit turun ke bawh
            force = self.engine.gravity_force(obj.posisi)
            obj.velocity += force * Konstata.DT_PLANET
            obj.posisi += obj.velocity  # peergerakan planet
            obj.trail.append(obj.posisi.copy())

            if len(obj.trail) > Konstata.MAX_TRAIL:
                # supaya tidak erorr di hapus terus ,dan tidak banyak makan memorie
                obj.trail.pop(0)

    def tembak_proton(self, target_x: float = 0.0, target_y: float = 0.0):
        """protonya akan bekerja pada posisi nembaknya"""
        start_x = -12.0
        start_y = numpy.clip(target_y, -7.0, 7.0)
        start_z = 0.0
        self.proton_pos = numpy.array([start_x, start_y, start_z])

        target = numpy.array([target_x, target_y, 0.0])
        arah = target - self.proton_pos
        an = numpy.linalg.norm(arah)

        if an > 0:
            arah = arah / an

        # update dari protonya
        speed = 0.38
        self.proton_vel = arah * speed
        self.proton_trail = [self.proton_pos.copy()]
        self.proton_hidup = True  # dia akan jalan saat di tembak

    def update_proton(self):
        if not self.proton_hidup:
            return

        force = self.engine.gravity_force_3d(self.proton_pos)
        self.proton_vel += force * Konstata.DT_PROTON
        self.proton_pos += self.proton_vel
        self.proton_trail.append(self.proton_pos.copy())
        if len(self.proton_trail) > 220:
            self.proton_trail.pop(0)

        # Hitung jarak 3D yang akurat ke pusat black hole (0,0,0)
        jarak_bh = numpy.linalg.norm(
            self.proton_pos[:2] - self.black_hole.posisi)

        if jarak_bh < 1.5:
            self.proton_hidup = False

        if numpy.linalg.norm(self.proton_pos) > 25:
            self.proton_hidup = False

    def render_grid(self):
        gx, gy = self.kamera.proyeksi(self.engine.generate_grid())
        self.grid_plot.set_data(gx, gy)

    def render_blackhole(self):
        bx, by = self.kamera.proyeksi(numpy.array([[0.0, 0.0, 0.0]]))
        cx, cy = bx[0], by[0]
        zoom = 16.0 / self.kamera.jarak
        self.bh_shadow.center = (cx, cy)
        self.bh_shadow.set_radius(2.0 * zoom)
        self.eh_ring.center = (cx, cy)
        self.eh_ring.set_radius(1.8 * zoom)
        self.eh_ring.set_alpha(0.3 + 0.3 * math.sin(self.frame_count * 0.03))
        self.bh_glow.center = (cx, cy)
        self.bh_glow.set_radius(6.0 * zoom)

    def render_planet(self):
        for i, planet in enumerate(self.planets):
            pz = self.engine.potensial(planet.posisi[0], planet.posisi[1])
            px, py = self.kamera.proyeksi(
                numpy.array([[planet.posisi[0], planet.posisi[1], pz]]))
            self.planet_plots[i].set_data([px[0]], [py[0]])
            if len(planet.trail) > 2:
                tn = numpy.array(planet.trail)
                zv = self.engine.potensial_batch(tn)
                tx, ty = self.kamera.proyeksi(
                    numpy.column_stack([tn[:, 0], tn[:, 1], zv]))
                self.planet_trail_plots[i].set_data(tx, ty)

    def render_proton(self):
        # Jika proton mati, kosongkan datanya dari layar
        # if not self.proton_hidup:
        #     self.proton_plot.set_data([], [])
        #     self.proton_tail_plot.set_data([], [])
        #     return
        #
        px, py = self.kamera.proyeksi(numpy.array([self.proton_pos]))
        self.proton_plot.set_data([px[0]], [py[0]])
        if len(self.proton_trail) > 2:
            tx, ty = self.kamera.proyeksi(numpy.array(self.proton_trail))
            self.proton_trail_plot.set_data(tx, ty)

    def render_hud(self):
        rata_fps = numpy.mean(self.riwayat_fps) if self.riwayat_fps else 0
        ke, pe, te = self.engine.total_energi()
        status = "HIDUP" if self.proton_hidup else "MATI"
        teks = (
            f"Az:{self.kamera.azimuth:.0f} El:{
                self.kamera.elevasi:.0f} Z:{self.kamera.jarak:.1f}\n"
            f"FPS:{rata_fps:.0f} Planet:{len(self.planets)}\n"
            f"Proton {status} ({self.proton_pos[0]:.1f},{self.proton_pos[1]:.1f},{
                self.proton_pos[2]:.1f})\n"
            f"KE:{ke:+.1f} PE:{pe:+.1f} TE:{te:+.1f}\n"
        )
        if self.paused:
            teks += "\nPAUSED\n"
        self.info_text.set_text(teks)

    def loop(self, frame):
        if not self.paused:
            self.frame_count += 1
            self.update_physics()
            self.update_proton()

        self.render_grid()
        self.render_blackhole()
        self.render_planet()
        self.render_proton()
        self.render_hud()

        now = time.perf_counter()
        dt = now - self.waktu_sebelumnya
        self.waktu_sebelumnya = now
        if dt > 0:
            self.riwayat_fps.append(1.0 / dt)
            if len(self.riwayat_fps) > 30:
                self.riwayat_fps.pop(0)

        return [
            self.grid_plot, self.bh_shadow, self.eh_ring, self.bh_glow,
            self.proton_plot, self.proton_trail_plot, self.info_text,
            *self.planet_plots, *self.planet_trail_plots,
        ]

    def run(self):
        """Jalakan"""
        nama = ["Biru", "Merah", "Hijau"]
        print(f"massa blackhole: {Konstata.BH_MASS}")
        for i, p in enumerate(self.planets):
            jarak = numpy.linalg.norm(p.posisi)
            print(f"Planet {nama[i]}")
            print(f"  Jarak ke BH : {jarak:.1f} unit")
            rasio = p.massa / Konstata.BH_MASS * 100
            print(f"rasio: {rasio}")
            print()
        plt.show()


if __name__ == "__main__":
    app = Rendering()
    app.run()
