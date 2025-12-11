import Phaser from "phaser";
import { COLORS, REGISTRY_KEYS, GAME_CONFIG } from "../game/constants";
import { UIFactory } from "../game/UIFactory";

export class SettingsScene extends Phaser.Scene {
  private countText!: Phaser.GameObjects.Text;
  private musicBtn!: Phaser.GameObjects.Text;
  private backBtn!: Phaser.GameObjects.Container;
  private title!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: "SettingsScene" });
  }

  create() {
    this.cameras.main.setBackgroundColor(COLORS.BG);
    this.title = UIFactory.createTitle(this, "RÉGLAGES");

    // Musique Toggle
    const isMusic = this.registry.get(REGISTRY_KEYS.MUSIC_ON);
    this.musicBtn = this.add
      .text(0, 0, `MUSIQUE: ${isMusic ? "ON" : "OFF"}`, {
        fontSize: "32px",
        color: COLORS.TEXT_MAIN,
        backgroundColor: "#ffffff55",
        padding: { x: 20, y: 10 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", this.toggleMusic, this);

    // Compteur Rennes
    const count = this.registry.get(REGISTRY_KEYS.REINDEER_COUNT);
    this.add
      .text(0, 0, "RENNES:", { fontSize: "15px", color: COLORS.TEXT_MAIN })
      .setOrigin(0.5)
      .setName("lbl");
    this.countText = this.add
      .text(0, 0, `${count}`, {
        fontSize: "40px",
        color: COLORS.TEXT_MAIN,
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    // Boutons +/-
    const minus = this.createControl("-", -1);
    const plus = this.createControl("+", 1);
    this.add.existing(minus);
    this.add.existing(plus);
    minus.setName("minus");
    plus.setName("plus"); // Pour resize

    this.backBtn = UIFactory.createButton(
      this,
      0,
      0,
      "RETOUR",
      COLORS.UI_BG,
      () => this.scene.start("MainMenuScene")
    );

    this.scale.on("resize", this.handleResize, this);
    this.handleResize(this.scale.gameSize);
  }

  private toggleMusic() {
    const newVal = !this.registry.get(REGISTRY_KEYS.MUSIC_ON);
    this.registry.set(REGISTRY_KEYS.MUSIC_ON, newVal);
    this.musicBtn.setText(`MUSIQUE: ${newVal ? "ON" : "OFF"}`);
  }

  private updateCount(delta: number) {
    let val = this.registry.get(REGISTRY_KEYS.REINDEER_COUNT) + delta;
    val = Phaser.Math.Clamp(
      val,
      GAME_CONFIG.MIN_REINDEER,
      GAME_CONFIG.MAX_REINDEER
    );
    this.registry.set(REGISTRY_KEYS.REINDEER_COUNT, val);
    this.countText.setText(`${val}`);
  }

  private createControl(txt: string, delta: number) {
    return this.add
      .text(0, 0, txt, {
        fontSize: "40px",
        color: COLORS.TEXT_LIGHT,
        backgroundColor: `#${COLORS.ACCENT.toString(16)}`,
        padding: { x: 20, y: 10 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", () => this.updateCount(delta));
  }

  private handleResize(gameSize: Phaser.Structs.Size) {
    if (!this.cameras.main) return;
    const { width, height } = gameSize;
    this.cameras.main.setSize(width, height);

    this.title.setPosition(width / 2, height * 0.15);
    this.musicBtn.setPosition(width / 2, height * 0.35);

    // Layout Rennes Controls
    const cy = height * 0.55;
    const countFontSize = `${Math.max(20, width * 0.04)}px`;

    // CORRECTION TYPAGE : Nous castons les GameObjects récupérés
    const lbl = this.children.getByName("lbl") as Phaser.GameObjects.Text;
    const minus = this.children.getByName("minus") as Phaser.GameObjects.Text;
    const plus = this.children.getByName("plus") as Phaser.GameObjects.Text;

    if (lbl) {
      lbl.setPosition(width / 2, cy - 60).setFontSize(countFontSize);
    }
    this.countText.setPosition(width / 2, cy + 20).setFontSize(countFontSize);

    if (minus) {
      minus.setPosition(width / 2 - 100, cy + 10).setFontSize(countFontSize);
    }
    if (plus) {
      plus.setPosition(width / 2 + 100, cy + 10).setFontSize(countFontSize);
    }

    this.backBtn.setPosition(width / 2, height - 80);
  }
}
