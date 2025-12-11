import Phaser from "phaser";
import { COLORS, type NeedType } from "./constants";

export class Reindeer extends Phaser.GameObjects.Container {
  public id: number;
  public currentNeed: NeedType | null = null;
  public patienceTimer: number = 0;
  public maxPatience: number;
  public isDead: boolean = false;

  // Composants visuels
  private bg: Phaser.GameObjects.Graphics;
  private patienceBar: Phaser.GameObjects.Graphics;
  private iconText: Phaser.GameObjects.Text;
  private spriteText: Phaser.GameObjects.Text;
  public clickZone: Phaser.GameObjects.Zone;

  constructor(scene: Phaser.Scene, id: number, maxPatience: number) {
    super(scene, 0, 0); // Position initiale à 0, gérée par la grille
    this.id = id;
    this.maxPatience = maxPatience;

    // 1. Fond (Doit être ajouté en premier)
    this.bg = scene.add.graphics();
    this.add(this.bg); // Index 0

    // 2. Sprite/Texte du Renne (La corne doit être visible)
    // Note: L'emoji '🦌' est plus large que haut. Le centrer sur X, Y le met au-dessus de son propre centre.
    this.spriteText = scene.add
      .text(0, 0, "🦌", { fontSize: "1px" })
      .setOrigin(0.5);
    this.add(this.spriteText); // Index 1

    // 3. Icône Besoin
    this.iconText = scene.add
      .text(0, 0, "", { fontSize: "1px" })
      .setOrigin(0.5);
    this.add(this.iconText); // Index 2

    // 4. Barre Patience
    this.patienceBar = scene.add.graphics();
    this.add(this.patienceBar); // Index 3

    // 5. Zone de Clic (CRITIQUE: Interactive dès la création)
    this.clickZone = scene.add.zone(0, 0, 1, 1).setOrigin(0.5);
    this.clickZone.setInteractive({ useHandCursor: true });
    this.add(this.clickZone);
  }

  /**
   * Redessine le renne en fonction de la taille de la cellule disponible
   */
  public resizeAndReposition(x: number, y: number, size: number) {
    this.setPosition(x, y);
    this.setSize(size, size); // Pour le container

    const effectiveSize = size * 0.9;

    // Fond
    this.bg.clear();
    this.bg.fillStyle(COLORS.BG, 1);
    this.bg.fillRoundedRect(-size / 2, -size / 2, size, size, 16);
    this.bg.lineStyle(2, 0xdddddd);
    this.bg.strokeRoundedRect(-size / 2, -size / 2, size, size, 16);

    // Textes (Scaling dynamique)
    this.spriteText
      .setFontSize(`${effectiveSize * 0.35}px`)
      .setY(effectiveSize * 0.05);
    this.iconText
      .setFontSize(`${effectiveSize * 0.3}px`)
      .setY(-effectiveSize * 0.25);

    // Zone de clic
    this.clickZone.setSize(size, size);

    // Barre de patience (position)
    this.patienceBar.y = size / 2 - 15;
    // Redessiner le fond gris de la barre ici pour éviter de le faire à chaque frame
    const barWidth = size * 0.8;
    this.patienceBar.clear();
    this.patienceBar.fillStyle(0xdddddd, 1);
    this.patienceBar.fillRect(-barWidth / 2, 0, barWidth, 8);
  }

  public updatePatienceVisuals(delta: number): boolean {
    if (!this.currentNeed || this.isDead) return false;

    this.patienceTimer -= delta;
    const pct = Math.max(0, this.patienceTimer / this.maxPatience);
    const barWidth = this.clickZone.width * 0.8;
    const height = 8;

    let color = COLORS.SUCCESS;
    if (pct < 0.5) color = COLORS.WARNING;
    if (pct < 0.25) color = COLORS.ACCENT;

    // On ne clear pas tout, on redessine juste le remplissage par dessus le gris
    // Note: pour être parfait, on devrait gérer des calques, mais ici clear partiel n'existe pas en Graphics simple.
    // On redessine tout c'est plus sûr.
    this.patienceBar.clear();
    this.patienceBar.fillStyle(0xdddddd, 1);
    this.patienceBar.fillRect(-barWidth / 2, 0, barWidth, height);
    this.patienceBar.fillStyle(color, 1);
    this.patienceBar.fillRect(-barWidth / 2, 0, barWidth * pct, height);

    return this.patienceTimer <= 0;
  }

  public setNeed(need: NeedType, icon: string) {
    this.currentNeed = need;
    this.patienceTimer = this.maxPatience;
    this.iconText.setText(icon);
  }

  public fulfillNeed() {
    this.currentNeed = null;
    this.patienceTimer = 0;
    this.iconText.setText("");
    this.patienceBar.clear();
  }
}
