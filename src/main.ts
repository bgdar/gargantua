import "./css/style.css";
import "./css/popup.css";
import { Renderer } from "./ts/render";
import {
  addPlanetFromData,
  helperSetColorProton,
  helperTembakProton,
  showGridKoordinat,
} from "./ts/helper";
import {
  actionSetProtonColor,
  actionTembakProton,
  actionToggleShowGridkoordinat,
} from "./ts/dom/action";
import { popupKeys, popupAddPlanet } from "./ts/dom/popups";

document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.querySelector("canvas") as HTMLCanvasElement;
  const ctx = canvas?.getContext("2d");

  // Otomatis fokus ke canvas saat mouse masuk/diklik
  // canvas.addEventListener("click", () => canvas.focus());

  // Ambil referensi elemen DOM
  const btnAddPlanet = document.getElementById(
    "add-planet",
  ) as HTMLButtonElement;
  const modalPlanet = document.getElementById("planet-modal") as HTMLDivElement;
  const btnCloseModal = document.getElementById(
    "close-modal",
  ) as HTMLButtonElement;
  const planetForm = document.getElementById("planet-form") as HTMLFormElement;

  /// action
  const action = document.getElementById("action") as HTMLDivElement;
  const btnShowGridkoordinat = action.querySelector(
    "#btn-show-koordinat",
  ) as HTMLButtonElement;

  const protonCnt = document.getElementById("proton-ctn") as HTMLDivElement;
  const btnTembakProton = protonCnt?.querySelector(
    "#tembak-proton",
  ) as HTMLButtonElement;
  const selectProtonColor = protonCnt?.querySelector(
    "#proton-color",
  ) as HTMLSelectElement;

  console.info(btnTembakProton, selectProtonColor);

  if (ctx) {
    const render = new Renderer(canvas, ctx);
    render.loop();

    // --------- calback popop declar
    const callbackAddPlanet = addPlanetFromData(render);
    const callbackShowGridKoordinat = showGridKoordinat(render);
    const callBackTembakProton = helperTembakProton(render);
    const callbackSetColorProton = helperSetColorProton(render);

    // --------- calback popop declar

    // --- popup section declar
    popupAddPlanet(
      btnAddPlanet,
      modalPlanet,
      btnCloseModal,
      planetForm,
      callbackAddPlanet,
    );
    popupKeys();

    // --- popup section declar
    actionToggleShowGridkoordinat(
      btnShowGridkoordinat,
      callbackShowGridKoordinat,
    );
    actionTembakProton(btnTembakProton, callBackTembakProton);
    actionSetProtonColor(selectProtonColor, callbackSetColorProton);

    // bisa tambah 1 planet , otomatis masuk loop()
    // render.tambahPlanet(
    //   new ObjekMassa(
    //     "4",
    //     LabelObjekMasa.Bintang,
    //     { x: 0.6, y: -2.0, z: 20.0 },
    //     { x: 0.04, y: 0.0, z: 0.0 },
    //     1.2,
    //     8,
    //     "#11cff52",
    //   ),
    // );
  }
});
