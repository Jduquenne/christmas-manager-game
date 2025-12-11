import Phaser from "phaser";
import { COLORS, LOCALSTORAGE_KEYS } from "../game/constants";
import { UIFactory } from "../game/UIFactory";

export class EndScene extends Phaser.Scene {
  private score = 0;
  private win = false;
  private title!: Phaser.GameObjects.Text;
  private scoreTxt!: Phaser.GameObjects.Text;
  private menuBtn!: Phaser.GameObjects.Container;
  private highscoreBtn!: Phaser.GameObjects.Container;

  constructor() {
    super({ key: "EndScene" });
  }

  init(data: { score: number; win: boolean }) {
    this.score = data.score;
    this.win = data.win;
  }

  create() {
    this.cameras.main.setBackgroundColor(COLORS.BG);
    this.saveScore();

    const msg = this.win ? "VICTOIRE !" : "GAME OVER";
    const color = this.win ? COLORS.SUCCESS : COLORS.ACCENT;

    this.title = this.add
      .text(0, 0, msg, {
        fontSize: "50px",
        color: `#${color.toString(16)}`,
        fontStyle: "bold",
      })
      .setOrigin(0.5);
    this.scoreTxt = this.add
      .text(0, 0, `SCORE : ${this.score}`, {
        fontSize: "36px",
        color: COLORS.TEXT_MAIN,
      })
      .setOrigin(0.5);

    this.highscoreBtn = UIFactory.createButton(
      this,
      0,
      0,
      "CLASSEMENT",
      COLORS.ITEM_SELECTED,
      () => this.scene.start("HighscoreScene")
    );
    this.menuBtn = UIFactory.createButton(
      this,
      0,
      0,
      "MENU",
      COLORS.UI_BG,
      () => this.scene.start("MainMenuScene")
    );

    this.scale.on("resize", this.handleResize, this);
    this.handleResize(this.scale.gameSize);
  }

  private saveScore() {
    try {
      const raw = localStorage.getItem(LOCALSTORAGE_KEYS.HIGHSCORES);
      const scores = raw ? JSON.parse(raw) : [];
      scores.push({ score: this.score });
      localStorage.setItem(
        LOCALSTORAGE_KEYS.HIGHSCORES,
        JSON.stringify(scores)
      );
    } catch (e) {
      console.error(e);
    }
  }

  private handleResize(gameSize: Phaser.Structs.Size) {
    if (!this.cameras.main) return;
    const { width, height } = gameSize;
    this.cameras.main.setSize(width, height);

    this.title.setPosition(width / 2, height * 0.25);
    this.scoreTxt.setPosition(width / 2, height * 0.35);

    this.highscoreBtn.setPosition(width / 2, height * 0.6);
    this.menuBtn.setPosition(width / 2, height * 0.75);
  }
}
