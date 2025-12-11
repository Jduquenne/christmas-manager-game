import Phaser from "phaser";
import { COLORS, GAME_CONFIG, NEEDS, type NeedType } from "../game/constants";
import { Reindeer } from "../game/Reindeer";
import { LayoutGrid } from "../game/LayoutGrid"; // Assure-toi que le chemin est bon

export class GameScene extends Phaser.Scene {
  // --- LAYOUT ENGINE ---
  private mainLayout!: LayoutGrid; // Grille principale (Interface)
  private reindeerLayout!: LayoutGrid; // Grille imbriquée (Jeu)

  // État
  private rennes: Reindeer[] = [];
  private inventoryItems: Record<
    string,
    { container: Phaser.GameObjects.Container; zone: Phaser.GameObjects.Zone }
  > = {};
  private score = 0;
  private lives = 3;
  private selectedItem: NeedType | null = null;
  private isGameOver = false;

  // UI Containers
  private hudContainer!: Phaser.GameObjects.Container;
  private gridContainer!: Phaser.GameObjects.Container;
  private inventoryContainer!: Phaser.GameObjects.Container;

  // Elements UI
  private scoreText!: Phaser.GameObjects.Text;
  private livesText!: Phaser.GameObjects.Text;

  // Logique Jeu
  private needDelay = GAME_CONFIG.INITIAL_NEED_DELAY_MS;
  private needsPerTurn = 1;
  private difficultyTimer = 0;
  private needEvent!: Phaser.Time.TimerEvent;

  constructor() {
    super({ key: "GameScene" });
  }

  create() {
    this.initGameState();
    this.createContainers();
    this.createHud();
    this.createInventory();
    this.createReindeers(); // Juste la création, pas le placement

    // --- INITIALISATION DES GRIDS ---
    // 1. MainLayout : 1 Colonne, 3 Lignes (HUD, JEU, INVENTAIRE)
    this.mainLayout = new LayoutGrid(this, 3, 1);

    // 2. ReindeerLayout : Sera configuré dynamiquement, on l'initie à vide
    this.reindeerLayout = new LayoutGrid(this, 1, 1);

    // Placement initial des conteneurs dans la grille principale
    // Col 0, Row 0 = HUD
    this.mainLayout.placeAt(0, 0, this.hudContainer, 0.5, 0.5);
    // Col 0, Row 1 = GridContainer (Zone de jeu)
    this.mainLayout.placeAt(0, 1, this.gridContainer, 0, -0.1);
    // Col 0, Row 2 = Inventory
    this.mainLayout.placeAt(0, 2, this.inventoryContainer, 0.5, 0.5);

    // Démarre la boucle de jeu
    this.startGameLoop();

    // Active le responsive system
    this.scale.on("resize", this.handleResize, this);
    this.handleResize(this.scale.gameSize);

    // DEBUG : Décommenter pour voir les lignes vertes
    // this.mainLayout.showDebug();
    // this.reindeerLayout.showDebug();
  }

  /**
   * C'EST ICI QUE TU MODIFIES TON LAYOUT
   * Cette fonction est appelée automatiquement quand l'écran change de taille.
   */
  private handleResize(gameSize: Phaser.Structs.Size) {
    if (!this.cameras.main) return;
    const { width, height } = gameSize;
    const isPortrait = height > width;

    // --- 1. CONFIGURATION DU MAIN LAYOUT (ROOT) ---
    this.mainLayout.rows = 3;
    this.mainLayout.cols = 1;

    // Définition des "Poids" (Weights) en pourcentage de la hauteur
    // HUD = 10%, JEU = 75%, INV = 15% (Adapte ces valeurs selon tes goûts)
    // En mode paysage, on réduit un peu le HUD et l'Inv
    const hudH = isPortrait ? 0.08 : 0.12;
    const invH = isPortrait ? 0.15 : 0.18;
    const gameH = 1 - (hudH + invH);

    this.mainLayout.setWeights([hudH, gameH, invH], [1]); // [Lignes], [Colonnes]
    this.mainLayout.resize(width, height);

    // --- 2. CONFIGURATION DU REINDEER LAYOUT (NESTED) ---
    // On récupère la taille exacte de la cellule "JEU" (Row 1) calculée par MainLayout
    const gameArea = this.mainLayout.getCellBounds(0, 1);

    // Calcul du nombre de colonnes pour les rennes (Logique Responsive)
    const count = this.rennes.length;
    let rCols = isPortrait ? 2 : Math.ceil(Math.sqrt(count * (width / height)));
    if (width > 600) rCols = Math.max(3, rCols); // Force 3 cols sur tablettes/desktop
    const rRows = Math.ceil(count / rCols);

    // Mise à jour de la sous-grille
    this.reindeerLayout.cols = rCols;
    this.reindeerLayout.rows = rRows;
    // Pas de poids spécifiques ici, on veut des cases égales pour les rennes
    this.reindeerLayout.setWeights(undefined, undefined);

    // On redimensionne la sous-grille en lui donnant les dimensions de sa zone parente
    this.reindeerLayout.resize(
      gameArea.width,
      gameArea.height,
      gameArea.x,
      gameArea.y
    );

    // --- 3. UI SPECIFICS (Backgrounds & Textes) ---
    // (Optionnel) On redessine les fonds ici car LayoutGrid gère la position,
    // mais pas la taille graphique des rectangles de fond.
    this.updateBackgrounds(width, height);
  }

  // --- Helpers d'initialisation ---

  private initGameState() {
    this.isGameOver = false;
    this.score = 0;
    this.lives = GAME_CONFIG.MAX_LIVES;
    this.rennes = [];
    this.selectedItem = null;
  }

  private createContainers() {
    this.hudContainer = this.add.container(0, 0);
    this.gridContainer = this.add.container(0, 0); // Contiendra les rennes
    this.inventoryContainer = this.add.container(0, 0);
  }

  private createReindeers() {
    const count = this.registry.get("renne_count") || 9;
    for (let i = 0; i < count; i++) {
      const renne = new Reindeer(this, i, GAME_CONFIG.MAX_PATIENCE_MS);
      renne.clickZone.on("pointerdown", () => this.handleInteraction(renne));
      this.rennes.push(renne);
      this.gridContainer.add(renne);

      // IMPORTANT : On ajoute le renne à la LayoutGrid mais sans position fixe pour l'instant
      // La position (col, row) sera recalculée dynamiquement si on le voulait,
      // mais ici on va les placer séquentiellement.
    }

    // On assigne les rennes aux cellules de la grille une bonne fois pour toutes
    // (ou on pourrait le refaire dans resize si l'ordre changeait)
    this.rennes.forEach((r, index) => {
      // Astuce: On stocke juste l'objet, grid layout calculera col/row dynamiquement
      // dans resize, MAIS LayoutGrid attend col/row dans placeAt.
      // Pour faire simple ici, on va déléguer le calcul col/row au resize loop ci-dessous.
      // Voir méthode `layoutReindeers` plus bas si besoin d'optimisation.
      // Pour l'instant, on laisse `layoutReindeerGrid` faire le job via resize
    });
  }

  // Surcharge du resize interne pour mapper les rennes sur la grille
  // Cette partie fait le lien entre l'array de rennes [0...N] et la grille (x,y)
  private updateReindeerGridMapping() {
    // Cette logique est maintenant gérée implicitement par la boucle ci-dessous
    // lors de l'appel à layout.resize, MAIS LayoutGrid a besoin qu'on lui dise "Toi tu vas en 0,0"

    // Réassignation propre des places à chaque resize pour s'adapter au changement de col/row
    const cols = this.reindeerLayout.cols;
    this.rennes.forEach((renne, index) => {
      const row = Math.floor(index / cols);
      const col = index % cols;
      this.reindeerLayout.placeAt(col, row, renne);
    });
  }

  private updateBackgrounds(w: number, h: number) {
    // Background HUD
    const hudBounds = this.mainLayout.getCellBounds(0, 0);
    const hudBg = this.hudContainer.getByName(
      "bg"
    ) as Phaser.GameObjects.Graphics;
    if (hudBg)
      hudBg
        .clear()
        .fillStyle(COLORS.UI_BG, 1)
        .fillRect(
          -hudBounds.width / 2,
          -hudBounds.height / 2,
          hudBounds.width,
          hudBounds.height
        );

    // Background Inventory
    const invBounds = this.mainLayout.getCellBounds(0, 2);
    const invBg = this.inventoryContainer.getByName(
      "bg"
    ) as Phaser.GameObjects.Graphics;
    if (invBg)
      invBg
        .clear()
        .fillStyle(COLORS.UI_BG, 1)
        .fillRect(
          -invBounds.width / 2,
          -invBounds.height / 2,
          invBounds.width,
          invBounds.height
        );

    // Update HUD Text Positions (Manual offset relative to container center)
    this.scoreText.setPosition(-hudBounds.width / 2 + 20, 0).setOrigin(0, 0.5);
    this.livesText.setPosition(hudBounds.width / 2 - 20, 0).setOrigin(1, 0.5);

    // Reposition Inventory Items inside their container
    // (Simple flex row logic inside the Inventory Container)
    const itemW = invBounds.width / 3;
    Object.keys(this.inventoryItems).forEach((key, idx) => {
      const { container, zone } = this.inventoryItems[key];
      // Local position inside the inventory strip
      const lx = (idx - 1) * itemW; // -1, 0, 1 centering
      container.setPosition(lx, 0);

      const btnSize = Math.min(itemW * 0.8, invBounds.height * 0.8);
      zone.setSize(btnSize, btnSize);

      // Graphics update
      const btnBg = container.list[0] as Phaser.GameObjects.Graphics;
      const icon = container.list[1] as Phaser.GameObjects.Text;
      const isSel = this.selectedItem === key;

      btnBg.clear();
      btnBg.fillStyle(isSel ? COLORS.ITEM_SELECTED : 0xffffff, isSel ? 1 : 0.2);
      btnBg.fillRoundedRect(-btnSize / 2, -btnSize / 2, btnSize, btnSize, 16);
      if (isSel)
        btnBg
          .lineStyle(4, 0xffffff, 1)
          .strokeRoundedRect(-btnSize / 2, -btnSize / 2, btnSize, btnSize, 16);
      icon.setFontSize(`${btnSize * 0.6}px`);
    });

    // Hack: On doit appeler ça ici pour que les rennes se mettent à jour avec les nouvelles coords
    this.updateReindeerGridMapping();
    // On force un refresh visuel de la sous-grille maintenant que les items sont placés
    // On passe les dimensions "globales" à resize, mais comme on a set offsetX/Y plus haut via gameArea, c'est bon.
    // NOTE: LayoutGrid.resize utilise width/height pour calculer les cellules.
    const gameArea = this.mainLayout.getCellBounds(0, 1);
    this.reindeerLayout.resize(
      gameArea.width,
      gameArea.height,
      gameArea.x,
      gameArea.y
    );
  }

  // --- Création Contenu Standard (Peu de changements) ---

  private createHud() {
    const bg = this.add.graphics();
    bg.setName("bg");
    this.scoreText = this.add.text(0, 0, "0", {
      fontSize: "24px",
      color: COLORS.TEXT_LIGHT,
      fontStyle: "bold",
    });
    this.livesText = this.add.text(0, 0, "", { fontSize: "24px" });
    this.hudContainer.add([bg, this.scoreText, this.livesText]);
    this.updateHudText();
  }

  private createInventory() {
    const bg = this.add.graphics();
    bg.setName("bg");
    this.inventoryContainer.add(bg);

    const items = [
      { key: NEEDS.CARROT, icon: "🥕" },
      { key: NEEDS.WATER, icon: "💧" },
      { key: NEEDS.HUG, icon: "❤️" },
    ];

    items.forEach((item) => {
      const cont = this.add.container(0, 0);
      const btnBg = this.add.graphics();
      const icon = this.add
        .text(0, 0, item.icon, { fontSize: "5px" })
        .setOrigin(0.5);
      const zone = this.add
        .zone(0, 0, 1, 1)
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });

      cont.add([btnBg, icon, zone]);
      zone.on("pointerdown", () => this.selectItem(item.key as NeedType));
      this.inventoryItems[item.key] = { container: cont, zone: zone };
      this.inventoryContainer.add(cont);
    });
  }

  // --- GAMEPLAY LOGIC (Inchangé) ---

  private startGameLoop() {
    this.needEvent = this.time.addEvent({
      delay: this.needDelay,
      callback: this.assignNeeds,
      callbackScope: this,
      loop: true,
    });
    this.assignNeeds();
  }

  private selectItem(key: NeedType) {
    this.selectedItem = key;
    this.handleResize(this.scale.gameSize);
  }

  private handleInteraction(renne: Reindeer) {
    if (this.isGameOver || renne.isDead || !renne.currentNeed) return;
    if (!this.selectedItem) {
      this.tweens.add({
        targets: this.inventoryContainer,
        y: this.inventoryContainer.y - 10,
        yoyo: true,
        duration: 100,
        repeat: 1,
      });
      return;
    }
    if (this.selectedItem === renne.currentNeed) {
      this.score += 100;
      this.updateHudText();
      this.showFeedback(renne, "+100", COLORS.SUCCESS);
      renne.fulfillNeed();
    } else {
      this.cameras.main.shake(200, 0.005);
      this.showFeedback(renne, "NON!", COLORS.ACCENT);
      this.loseLife();
    }
  }

  private assignNeeds() {
    if (this.isGameOver) return;
    const available = this.rennes.filter(
      (r) => r.currentNeed === null && !r.isDead
    );
    const count = Math.min(this.needsPerTurn, available.length);
    const targets = available.sort(() => 0.5 - Math.random()).slice(0, count);

    targets.forEach((t) => {
      const types = Object.values(NEEDS);
      const type = types[Phaser.Math.Between(0, types.length - 1)];
      const icon =
        type === NEEDS.CARROT ? "🥕" : type === NEEDS.WATER ? "💧" : "❤️";
      t.setNeed(type, icon);
      this.tweens.add({
        targets: t,
        scale: { from: 0.9, to: 1.0 },
        yoyo: true,
        duration: 200,
      });
    });
  }

  private updateHudText() {
    this.scoreText.setText(`SCORE: ${this.score}`);
    this.livesText.setText("❤️".repeat(Math.max(0, this.lives)));
  }

  private loseLife() {
    this.lives--;
    this.updateHudText();
    if (this.lives <= 0) {
      this.isGameOver = true;
      this.needEvent.remove();
      this.scene.start("EndScene", { score: this.score, win: false });
    }
  }

  private showFeedback(
    obj: { x: number; y: number },
    text: string,
    color: number
  ) {
    const txt = this.add
      .text(obj.x, obj.y, text, {
        fontSize: "32px",
        color: `#${color.toString(16)}`,
        fontStyle: "bold",
        stroke: "#FFF",
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    this.gridContainer.add(txt);
    this.tweens.add({
      targets: txt,
      y: obj.y - 50,
      alpha: 0,
      duration: 800,
      onComplete: () => txt.destroy(),
    });
  }

  update(_time: number, delta: number) {
    if (this.isGameOver) return;
    this.difficultyTimer += delta;
    if (this.difficultyTimer >= GAME_CONFIG.DIFFICULTY_INCREMENT_INTERVAL_MS) {
      // Logique difficulté simplifiée pour l'exemple
      if (this.needDelay > GAME_CONFIG.MIN_NEED_DELAY_MS) this.needDelay -= 250;
      this.difficultyTimer = 0;
    }
    this.rennes.forEach((r) => {
      if (r.updatePatienceVisuals(delta)) {
        this.loseLife();
        r.fulfillNeed();
        this.showFeedback(r, "😡", COLORS.ACCENT);
      }
    });
  }
}
