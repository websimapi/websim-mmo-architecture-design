import { World } from './world.js';
import { NetworkManager } from './network.js';
import { EntityManager } from './entity.js';

class MMOClient {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.world = new World(this.canvas);
    this.network = new NetworkManager();
    this.entities = new EntityManager();
    
    this.initialize();
  }

  async initialize() {
    try {
      await this.network.connect();
      this.setupGameLoop();
      this.bindEvents();
    } catch (err) {
      console.error('Failed to initialize client:', err);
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
    this.world.update();
    this.entities.update();
  }

  render() {
    this.world.render();
    this.entities.render();
  }

  bindEvents() {
    window.addEventListener('resize', () => this.world.handleResize());
  }
}

// Initialize demo client
const client = new MMOClient();