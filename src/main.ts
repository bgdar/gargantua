import "./css/style.css";
import "./css/popup.css";
import { Renderer } from "./ts/render";
import { popupAddPlanet, popupKeys } from "./ts/popups";
import { colors, LabelObjekMasa, ObjekMassa } from "./ts/types";

document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.querySelector("canvas") as HTMLCanvasElement;
  const ctx = canvas?.getContext("2d");

  // Ambil referensi elemen DOM
  const btnAddPlanet = document.getElementById(
    "add-planet",
  ) as HTMLButtonElement;
  const modalPlanet = document.getElementById("planet-modal") as HTMLDivElement;
  const btnCloseModal = document.getElementById(
    "close-modal",
  ) as HTMLButtonElement;
  const planetForm = document.getElementById("planet-form") as HTMLFormElement;

  const newPlanet = popupAddPlanet(
    btnAddPlanet,
    modalPlanet,
    btnCloseModal,
    planetForm,
  );
  popupKeys();

  const fistPlanets = [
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

  if (ctx) {
    const render = new Renderer(canvas, ctx);
    render.tambahPlanet(
      new ObjekMassa(
        "4",
        LabelObjekMasa.Bintang,
        { x: 0.6, y: -2.0, z: 20.0 },
        { x: 0.04, y: 0.0, z: 0.0 },
        1.2,
        8,
        "#11cff52",
      ),
    );
    newPlanet;
    render.loop();
    //
    //   function main() {
    //     if (ctx) {
    //       // Hitung Delta Time (dt)
    //       const now = performance.now();
    //       // Batasi dt maksimal 0.1s agar saat tab tidak aktif simulasi tidak loncat ekstrem
    //       const dt = Math.min((now - render.waktu_sebelumnya) / 1000, 0.1);
    //       render.waktu_sebelumnya = now;
    //
    //       // untuk skerang  cek aja 1 kalilagi
    //       ctx.fillStyle = colors.backgroundSpace;
    //       ctx.fillRect(0, 0, canvas.width, canvas.height);
    //
    //       if (!render.paused) {
    //         // selama simulasi jalan
    //         render.frame_count++;
    //         render.update_physics(dt);
    //         render.update_proton(dt);
    //       }
    //
    //       // Jalankan seluruh modul gambar layer demi layer
    //       render.render_grid();
    //       render.render_blackhole();
    //       fistPlanets.forEach((v) => render.render_planet(v));
    //       render.render_proton();
    //       render.render_hud();
    //
    //       if (dt > 0) {
    //         render.riwayat_fps.push(1.0 / dt);
    //         if (render.riwayat_fps.length > 30) {
    //           render.riwayat_fps.shift();
    //         }
    //       }
    //
    //       // Ulangi frame berikutnya secara rekursif
    //       requestAnimationFrame(main);
    //     }
    //   }
    //
    //   main();
  }
});
