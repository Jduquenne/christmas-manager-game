import Phaser from "phaser";
import { COLORS } from "../game/constants";
import { UIFactory } from "../game/UIFactory";

export class MainMenuScene extends Phaser.Scene {
  // Références pour repositionnement
  private playBtn!: Phaser.GameObjects.Container;
  private scoreBtn!: Phaser.GameObjects.Container;
  private settingsText!: Phaser.GameObjects.Text;
  private title!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: "MainMenuScene" });
  }

  create() {
    this.cameras.main.setBackgroundColor(COLORS.BG);

    this.title = UIFactory.createTitle(this, "RENNE URGENCE");

    // Création des boutons via Factory
    this.playBtn = UIFactory.createButton(
      this,
      0,
      0,
      "JOUER",
      COLORS.ACCENT,
      () => this.scene.start("GameScene")
    );
    this.scoreBtn = UIFactory.createButton(
      this,
      0,
      0,
      "CLASSEMENT",
      COLORS.UI_BG,
      () => this.scene.start("HighscoreScene")
    );

    this.settingsText = this.add
      .text(0, 0, "⚙", { fontSize: "50px", color: COLORS.TEXT_MAIN })
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", () => this.scene.start("SettingsScene"));

    this.scale.on("resize", this.handleResize, this);
    this.handleResize(this.scale.gameSize);
  }

  private handleResize(gameSize: Phaser.Structs.Size) {
    if (!this.cameras.main) return; // Sécurité
    const { width, height } = gameSize;
    this.cameras.main.setSize(width, height);

    // Layout
    this.title.setPosition(width / 2, height * 0.25);
    this.title.setFontSize(`${Math.max(40, width * 0.08)}px`);

    this.playBtn.setPosition(width / 2, height * 0.55);
    this.scoreBtn.setPosition(width / 2, height * 0.7);

    this.settingsText.setPosition(width - 20, height - 20).setOrigin(1, 1);
  }
}
