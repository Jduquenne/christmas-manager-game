import Phaser from "phaser";
import { COLORS } from "./constants";

export class UIFactory {
  /**
   * Crée un bouton standardisé, centré et interactif.
   */
  public static createButton(
    scene: Phaser.Scene,
    x: number,
    y: number,
    text: string,
    color: number,
    callback: () => void
  ): Phaser.GameObjects.Container {
    const width = 300;
    const height = 60;

    // 1. Fond (Centré sur 0,0)
    const btnBg = scene.add.graphics({ fillStyle: { color: color } });
    btnBg.fillRoundedRect(-width / 2, -height / 2, width, height, 10);

    // 2. Texte (Centré sur 0,0)
    const textColor =
      color === COLORS.ITEM_SELECTED || color === COLORS.WARNING
        ? COLORS.TEXT_MAIN
        : COLORS.TEXT_LIGHT;
    const btnText = scene.add
      .text(0, 0, text, {
        fontSize: "24px",
        color: textColor,
        fontStyle: "bold",
        fontFamily: "Arial",
      })
      .setOrigin(0.5);

    // 3. Conteneur
    const container = scene.add.container(x, y, [btnBg, btnText]);
    container.setSize(width, height);

    // 4. Interaction (Sur le Graphics, parfaitement aligné)
    btnBg.setInteractive(
      new Phaser.Geom.Rectangle(-width / 2, -height / 2, width, height),
      Phaser.Geom.Rectangle.Contains
    );
    btnBg.on("pointerdown", callback);

    // Petit effet de survol pour PC
    btnBg.on("pointerover", () => {
      scene.tweens.add({ targets: container, scale: 1.05, duration: 100 });
    });
    btnBg.on("pointerout", () => {
      scene.tweens.add({ targets: container, scale: 1.0, duration: 100 });
    });

    return container;
  }

  /**
   * Crée un titre responsive.
   */
  public static createTitle(
    scene: Phaser.Scene,
    text: string
  ): Phaser.GameObjects.Text {
    return scene.add
      .text(scene.scale.width / 2, scene.scale.height * 0.15, text, {
        fontSize: "48px",
        color: COLORS.TEXT_MAIN,
        fontStyle: "bold",
        fontFamily: "Arial",
      })
      .setOrigin(0.5);
  }
}
