import Phaser from "phaser";

export class LayoutGrid {
  private scene: Phaser.Scene;
  public rows: number;
  public cols: number;
  public width: number;
  public height: number;
  private items: Map<
    string,
    Phaser.GameObjects.Container | Phaser.GameObjects.GameObject
  >;

  // Configuration des poids (comme flex-grow ou grid-template-rows/cols)
  // Par défaut null = distribution égale
  private rowWeights: number[] | null = null;
  private colWeights: number[] | null = null;

  // Debug
  private debugGraphics: Phaser.GameObjects.Graphics | null = null;
  private offsetX: number = 0;
  private offsetY: number = 0;

  constructor(scene: Phaser.Scene, rows: number, cols: number) {
    this.scene = scene;
    this.rows = rows;
    this.cols = cols;
    this.width = scene.scale.width;
    this.height = scene.scale.height;
    this.items = new Map();
  }

  /**
   * Définit les proportions des lignes et colonnes.
   * La somme des poids doit idéalement faire 1 (ex: [0.1, 0.8, 0.1] pour 10%, 80%, 10%)
   * @param rowWeights Tableau de poids pour les lignes (ex: [0.1, 0.8, 0.1])
   * @param colWeights Tableau de poids pour les colonnes (ex: [0.5, 0.5])
   */
  public setWeights(rowWeights?: number[], colWeights?: number[]) {
    this.rowWeights = rowWeights || null;
    this.colWeights = colWeights || null;
    // Vérification de sécurité basique
    if (this.rowWeights && this.rowWeights.length !== this.rows) {
      console.warn(
        `LayoutGrid: Row weights count (${this.rowWeights.length}) doesn't match rows count (${this.rows})`
      );
    }
    if (this.colWeights && this.colWeights.length !== this.cols) {
      console.warn(
        `LayoutGrid: Col weights count (${this.colWeights.length}) doesn't match cols count (${this.cols})`
      );
    }
  }

  /**
   * Place un objet dans une cellule spécifique.
   */
  public placeAt(
    col: number,
    row: number,
    item: Phaser.GameObjects.Container | Phaser.GameObjects.GameObject,
    alignX: number = 0.5,
    alignY: number = 0.5
  ) {
    const key = `${col},${row}`;
    this.items.set(key, item);

    (item as any)._gridAlignX = alignX;
    (item as any)._gridAlignY = alignY;
    (item as any)._gridCol = col;
    (item as any)._gridRow = row;

    this.updateItemPosition(item, col, row, alignX, alignY);
  }

  /**
   * Recalcule la grille.
   * @param width Largeur disponible
   * @param height Hauteur disponible
   * @param offsetX (Optionnel) Décalage X si la grille n'est pas en 0,0
   * @param offsetY (Optionnel) Décalage Y
   */
  public resize(
    width: number,
    height: number,
    offsetX: number = 0,
    offsetY: number = 0
  ) {
    this.width = width;
    this.height = height;
    this.offsetX = offsetX;
    this.offsetY = offsetY;

    this.items.forEach((item) => {
      const col = (item as any)._gridCol;
      const row = (item as any)._gridRow;
      const ax = (item as any)._gridAlignX;
      const ay = (item as any)._gridAlignY;
      this.updateItemPosition(item, col, row, ax, ay);
    });

    if (this.debugGraphics) this.drawDebug();
  }

  /**
   * Retourne les dimensions et la position d'une cellule spécifique.
   * Utile pour imbriquer des grilles !
   */
  public getCellBounds(
    col: number,
    row: number
  ): { x: number; y: number; width: number; height: number } {
    // Calcul X et Width
    let cellX = 0;
    let cellW = 0;

    if (this.colWeights) {
      // Calcul basé sur les poids
      let accumX = 0;
      for (let i = 0; i < col; i++) accumX += this.colWeights[i];
      cellX = accumX * this.width;
      cellW = this.colWeights[col] * this.width;
    } else {
      // Distribution égale
      cellW = this.width / this.cols;
      cellX = col * cellW;
    }

    // Calcul Y et Height
    let cellY = 0;
    let cellH = 0;

    if (this.rowWeights) {
      let accumY = 0;
      for (let i = 0; i < row; i++) accumY += this.rowWeights[i];
      cellY = accumY * this.height;
      cellH = this.rowWeights[row] * this.height;
    } else {
      cellH = this.height / this.rows;
      cellY = row * cellH;
    }

    return {
      x: this.offsetX + cellX,
      y: this.offsetY + cellY,
      width: cellW,
      height: cellH,
    };
  }

  private updateItemPosition(
    item: any,
    col: number,
    row: number,
    ax: number,
    ay: number
  ) {
    const bounds = this.getCellBounds(col, row);

    const finalX = bounds.x + bounds.width * ax;
    const finalY = bounds.y + bounds.height * ay;

    if (item.setPosition) {
      item.setPosition(finalX, finalY);
    }

    // Responsive automatique pour les objets compatibles (Renne, UI)
    if (typeof item.resizeAndReposition === "function") {
      const padding = 5;
      const size = Math.min(bounds.width, bounds.height) - padding * 2;
      item.resizeAndReposition(finalX, finalY, size);
    }
  }

  public showDebug() {
    if (!this.debugGraphics) {
      this.debugGraphics = this.scene.add.graphics();
      this.debugGraphics.setDepth(100);
    }
    this.drawDebug();
  }

  private drawDebug() {
    if (!this.debugGraphics) return;
    this.debugGraphics.clear();
    this.debugGraphics.lineStyle(2, 0x00ff00, 0.5);

    // Dessin des cases
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const bounds = this.getCellBounds(c, r);
        this.debugGraphics.strokeRect(
          bounds.x,
          bounds.y,
          bounds.width,
          bounds.height
        );
      }
    }
  }
}
