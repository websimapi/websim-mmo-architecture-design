import { World } from './world.js';
import { NetworkManager } from './network.js';
import { EntityManager } from './entity.js';

class MMOClient {
  constructor() {
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.init());
    } else {
      this.init();
    }
  }

  init() {
    try {
      this.canvas = document.getElementById('game-canvas');
      if (!this.canvas) {
        throw new Error('Could not find game canvas element');
      }

      this.world = new World(this.canvas);
      this.network = new NetworkManager();
      this.entities = new EntityManager();
      
      this.initialize();
    } catch (err) {
      console.error('Failed to initialize client:', err);
      this.handleInitError(err);
    }
  }

  handleInitError(error) {
    // Create an error display element
    const errorDisplay = document.createElement('div');
    errorDisplay.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: rgba(255, 0, 0, 0.8);
      color: white;
      padding: 20px;
      border-radius: 5px;
      z-index: 1000;
    `;
    errorDisplay.textContent = `Failed to initialize client: ${error.message}`;
    document.body.appendChild(errorDisplay);
  }

  async initialize() {
    try {
      await this.network.connect();
      this.setupGameLoop();
      this.bindEvents();
    } catch (err) {
      console.error('Failed to initialize network:', err);
      this.handleInitError(err);
    }
  }

  setupGameLoop() {
    const loop = () => {
      this.update();
      this.render();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  update() {
    if (this.world) {
      this.world.update();
    }
    if (this.entities) {
      this.entities.update();
    }
  }

  render() {
    if (this.world) {
      this.world.render();
    }
    if (this.entities) {
      this.entities.render();
    }
  }

  bindEvents() {
    window.addEventListener('resize', () => {
      if (this.world) {
        this.world.handleResize();
      }
    });
  }
}

// Initialize client when script loads
window.client = new MMOClient();