import Phaser from "phaser";
import { COLORS, LOCALSTORAGE_KEYS } from "../game/constants";

interface HighscoreEntry {
  score: number;
  date: number;
}

export class HighscoreScene extends Phaser.Scene {
  private highscores: HighscoreEntry[] = [];
  private scoreTextObjects: Phaser.GameObjects.Text[] = [];
  private menuButtonContainer!: Phaser.GameObjects.Container;

  constructor() {
    super({ key: "HighscoreScene" });
  }

  create() {
    this.cameras.main.setBackgroundColor(COLORS.BG);
    this.highscores = this.loadHighscores();

    this.add
      .text(this.scale.width / 2, 80, "TOP 5 - MEILLEURS SCORES", {
        fontSize: "48px",
        color: COLORS.TEXT_MAIN,
        fontStyle: "bold",
      })
      .setOrigin(0.5)
      .setName("title"); // Ajout d'un nom pour le référencement

    this.displayHighscores();
    this.createBackButton();

    this.scale.on("resize", this.handleResize, this);
    this.handleResize(this.scale.gameSize);
  }

  // --- Gestion du LocalStorage ---

  private loadHighscores(): HighscoreEntry[] {
    try {
      // Utilisation de la constante pour la clé localStorage
      const scoresJson = localStorage.getItem(LOCALSTORAGE_KEYS.HIGHSCORES);
      if (scoresJson) {
        const scores: HighscoreEntry[] = JSON.parse(scoresJson);
        return scores.sort((a, b) => b.score - a.score).slice(0, 5);
      }
    } catch (e) {
      console.error("Erreur lors du chargement des scores :", e);
    }
    return [];
  }

  // --- Affichage et Mise en page ---

  private displayHighscores() {
    this.scoreTextObjects.forEach((text) => text.destroy());
    this.scoreTextObjects = [];

    const x = this.scale.width / 2;
    let y = 200;
    const fontSize = Math.max(30, this.scale.width * 0.03);

    if (this.highscores.length === 0) {
      this.add
        .text(x, y, "Aucun score enregistré.", {
          fontSize: `${fontSize}px`,
          color: COLORS.TEXT_MAIN,
        })
        .setOrigin(0.5);
    } else {
      this.highscores.forEach((entry, index) => {
        const rankText = `N°${index + 1}:`;
        const scoreText = `Score: ${entry.score.toString().padStart(6, "0")}`;

        const textObj = this.add
          .text(x, y, `${rankText} ${scoreText}`, {
            fontSize: `${fontSize}px`,
            color:
              index === 0 ? `#${COLORS.ACCENT.toString(16)}` : COLORS.TEXT_MAIN,
            fontStyle: index === 0 ? "bold" : "",
          })
          .setOrigin(0.5);

        this.scoreTextObjects.push(textObj);
        y += fontSize * 1.5;
      });
    }
  }

  private createInteractiveButton(
    text: string,
    color: number,
    sceneKey: string
  ): Phaser.GameObjects.Container {
    const width = 300;
    const height = 60;

    const btnBg = this.add.graphics({ fillStyle: { color: color } });

    // DESSIN AUTOUR DU CENTRE (0, 0)
    btnBg.fillRoundedRect(-width / 2, -height / 2, width, height, 10);

    const btnText = this.add
      .text(0, 0, text, {
        fontSize: "24px",
        color:
          color === COLORS.ITEM_SELECTED ? COLORS.TEXT_MAIN : COLORS.TEXT_LIGHT,
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    const btnContainer = this.add.container(0, 0, [btnBg, btnText]);
    btnContainer.setSize(width, height);

    // FIX CLÉ : Utiliser la même zone d'interaction centrée que le dessin
    btnBg.setInteractive(
      new Phaser.Geom.Rectangle(-width / 2, -height / 2, width, height),
      Phaser.Geom.Rectangle.Contains
    );

    // Logique de clic
    btnBg.on("pointerdown", () => this.scene.start(sceneKey));

    return btnContainer;
  }

  private createBackButton() {
    this.menuButtonContainer = this.createInteractiveButton(
      "RETOUR AU MENU",
      COLORS.UI_BG,
      "MainMenuScene"
    );
    this.add.existing(this.menuButtonContainer);
  }

  private handleResize(gameSize: Phaser.Structs.Size) {
    const width = gameSize.width;
    const height = gameSize.height;

    if (!this.cameras || !this.cameras.main) {
      return;
    }

    this.cameras.main.setSize(width, height);

    // Mettre à jour le titre
    const title = this.children.getByName("title") as Phaser.GameObjects.Text;
    if (title) {
      title.setPosition(width / 2, 80);
      title.setFontSize(`${Math.max(30, width * 0.06)}px`);
    }

    // Mettre à jour l'affichage du classement (position et taille des entrées)
    this.displayHighscores();

    // Mettre à jour le bouton de retour (récupération par son nom)
    if (this.menuButtonContainer) {
      this.menuButtonContainer.setPosition(
        this.scale.width / 2,
        this.scale.height - 80
      );
    }
  }
}
