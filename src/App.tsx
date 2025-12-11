import { useEffect } from 'react';
import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { MainMenuScene } from './scenes/MainMenuScene';
import { GameScene } from './scenes/GameScene';
import { SettingsScene } from './scenes/SettingsScene';
import { HighscoreScene } from './scenes/HighscoreScene';
import { EndScene } from './scenes/EndScene';

import './App.css'; // Assurez-vous que le CSS met body { overflow: hidden; margin: 0; }

function App() {
  useEffect(() => {
    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: 'game-container',
      backgroundColor: '#0F1E3D',
      scale: {
        mode: Phaser.Scale.RESIZE,
        width: '100%',
        height: '100%',
      },
      input: { activePointers: 3 }, // Multitouch
      scene: [BootScene, MainMenuScene, GameScene, SettingsScene, HighscoreScene, EndScene]
    };

    const game = new Phaser.Game(config);
    return () => { game.destroy(true); };
  }, []);

  return <div id="game-container" style={{ width: '100vw', height: '100vh', overflow: 'hidden' }} />;
}

export default App;