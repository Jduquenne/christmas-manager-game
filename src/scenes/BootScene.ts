import Phaser from "phaser";
import { REGISTRY_KEYS } from "../game/constants";

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: "BootScene" });
  }

  create() {
    // Initialisation des données globales
    this.registry.set(REGISTRY_KEYS.MUSIC_ON, true);
    this.registry.set(REGISTRY_KEYS.REINDEER_COUNT, 4);

    this.scene.start("MainMenuScene");
  }
}
