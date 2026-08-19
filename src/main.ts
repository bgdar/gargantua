import "./css/style.css";
import "./css/popup.css";

import { Renderer } from "./ts/render";
import {
  helperAddPlanetFromData,
  helperGridColorSelect,
  helperPhotonShooting,
  helperPlanetDeletedSelect,
  helperSetColorPhoton,
  helperShowGridCoordinate,
} from "./ts/helper";
import {
  actionGridColorSelect,
  actionPlanetDeletedSelect,
  actionSetProtonColor,
  actionShootingProton,
  actionToggleShowGridkoordinat,
} from "./ts/dom/action";
import { containerHistoryManager, containerKeys } from "./ts/dom/container";
import { popupAddPlanet } from "./ts/dom/popups";

document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.querySelector("canvas") as HTMLCanvasElement;
  const ctx = canvas?.getContext("2d");

  // Otomatis fokus ke canvas saat mouse masuk/diklik
  // canvas.addEventListener("click", () => canvas.focus());

  // Keys
  const btnKeysTag = document.getElementById("btn-keys") as HTMLButtonElement;

  // planet
  const planetCntTag = document.getElementById("planet-cnt") as HTMLDivElement;
  const btnAddPlanetTag = planetCntTag.querySelector(
    "#add-planet",
  ) as HTMLButtonElement;
  const selectedDeletetPlanetTag = planetCntTag.querySelector(
    "#deleted-planet",
  ) as HTMLSelectElement;

  const modalPlanetTag = document.getElementById(
    "planet-modal",
  ) as HTMLDivElement;
  const btnCloseModalTag = document.getElementById(
    "close-modal",
  ) as HTMLButtonElement;
  const planetFormTag = document.getElementById(
    "planet-form",
  ) as HTMLFormElement;

  // history
  // masukin sini aja
  const btnHistoryTag = document.getElementById("history") as HTMLButtonElement;

  /// action
  const actionCntTag = document.getElementById("action-cnt") as HTMLDivElement;
  const btnShowGridCoordinateTag = actionCntTag.querySelector(
    "#btn-show-koordinat",
  ) as HTMLButtonElement;
  const selectedGridColorTag = actionCntTag.querySelector(
    "#grid-color",
  ) as HTMLSelectElement;

  const photonCntTag = document.getElementById("photon-cnt") as HTMLDivElement;
  const btnShootingProtonTag = photonCntTag.querySelector(
    "#shoot-photon",
  ) as HTMLButtonElement;
  const selectProtonColorTag = photonCntTag.querySelector(
    "#photon-color",
  ) as HTMLSelectElement;

  if (ctx) {
    // container type class
    const containerHistory = new containerHistoryManager();

    const render = new Renderer(canvas, ctx, containerHistory);
    render.loop();

    // --------- calback popop declar
    const callbackAddPlanet = helperAddPlanetFromData(render);
    const callbackShowGridCoordinate = helperShowGridCoordinate(render);
    const callBackShootingPhoton = helperPhotonShooting(render);
    const callbackSetColorPhoton = helperSetColorPhoton(render);
    const callbackPlanetDeletedSelect = helperPlanetDeletedSelect(render);
    const callbackGridColorSelect = helperGridColorSelect(render);

    // --------- calback popop declar

    // --- popup section declar
    popupAddPlanet(
      btnAddPlanetTag,
      modalPlanetTag,
      btnCloseModalTag,
      planetFormTag,
      selectedDeletetPlanetTag, // butuh di sini untuk update data id planet ke tag deleted
      callbackAddPlanet,
    );

    containerKeys(btnKeysTag);
    containerHistory.updateContainer(btnHistoryTag);

    // --- popup section declar
    actionToggleShowGridkoordinat(
      btnShowGridCoordinateTag,
      callbackShowGridCoordinate,
    );
    actionGridColorSelect(selectedGridColorTag, callbackGridColorSelect);
    actionShootingProton(btnShootingProtonTag, callBackShootingPhoton);
    actionSetProtonColor(selectProtonColorTag, callbackSetColorPhoton);

    actionPlanetDeletedSelect(
      selectedDeletetPlanetTag,
      callbackPlanetDeletedSelect,
    );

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
