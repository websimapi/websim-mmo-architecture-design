export class NetworkManager {
  constructor() {
    this.socket = null;
    this.serverUrl = 'wss://game-server.example.com'; // Example URL
    this.connected = false;
    this.instanceId = null;
    this.playerId = null;
    this.messageQueue = [];
    this.buildUpdateBuffer = [];
    this.lastBuildUpdate = Date.now();
    this.BUILD_UPDATE_INTERVAL = 200; // 5 updates per second
    
    this.handlers = new Map();
    this.setupDefaultHandlers();
  }

  setupDefaultHandlers() {
    this.handlers.set('instance_transition', this.handleInstanceTransition.bind(this));
    this.handlers.set('build_update', this.handleBuildUpdate.bind(this));
    this.handlers.set('player_count', this.handlePlayerCount.bind(this));
    this.handlers.set('merge_notice', this.handleMergeNotice.bind(this));
  }

  async connect() {
    return new Promise((resolve, reject) => {
      try {
        this.socket = io(this.serverUrl, {
          reconnection: true,
          reconnectionDelay: 1000,
          reconnectionDelayMax: 5000,
          reconnectionAttempts: 5
        });
        
        this.socket.on('connect', () => {
          this.connected = true;
          this.playerId = this.socket.id;
          this.flushMessageQueue();
          console.log('Connected to game server');
          resolve();
        });

        this.socket.on('disconnect', () => {
          this.connected = false;
          console.log('Disconnected from game server');
        });

        this.setupMessageHandlers();
      } catch (err) {
        reject(err);
      }
    });
  }

  setupMessageHandlers() {
    for (const [event, handler] of this.handlers) {
      this.socket.on(event, handler);
    }
  }

  handleInstanceTransition(data) {
    const { fromInstance, toInstance, position } = data;
    // Handle player transition between instances
    this.instanceId = toInstance;
    // Trigger loading of new instance data
    this.requestInstanceData(toInstance);
  }

  handleBuildUpdate(data) {
    const { builds, instanceId } = data;
    // Update local build cache
    this.buildUpdateBuffer.push(...builds);
    
    // Process build updates if enough time has passed
    const now = Date.now();
    if (now - this.lastBuildUpdate > this.BUILD_UPDATE_INTERVAL) {
      this.processBuildUpdates();
      this.lastBuildUpdate = now;
    }
  }

  handlePlayerCount(data) {
    const { instanceId, count } = data;
    // Update local player count
    if (this.instanceId === instanceId) {
      // Trigger UI update
      this.emit('player_count_update', count);
    }
  }

  handleMergeNotice(data) {
    const { targetInstance, sourceInstance } = data;
    // Prepare for instance merge
    if (this.instanceId === sourceInstance) {
      // Begin transition to target instance
      this.prepareInstanceMerge(targetInstance);
    }
  }

  processBuildUpdates() {
    if (this.buildUpdateBuffer.length === 0) return;
    
    // Group updates by type
    const updates = {
      create: [],
      modify: [],
      delete: []
    };
    
    for (const update of this.buildUpdateBuffer) {
      updates[update.type].push(update);
    }
    
    // Process each type of update
    this.processCreateUpdates(updates.create);
    this.processModifyUpdates(updates.modify);
    this.processDeleteUpdates(updates.delete);
    
    // Clear buffer
    this.buildUpdateBuffer = [];
  }

  processCreateUpdates(creates) {
    for (const create of creates) {
      this.emit('build_created', create);
    }
  }

  processModifyUpdates(modifies) {
    for (const modify of modifies) {
      this.emit('build_modified', modify);
    }
  }

  processDeleteUpdates(deletes) {
    for (const del of deletes) {
      this.emit('build_deleted', del);
    }
  }

  requestInstanceData(instanceId) {
    this.send('request_instance_data', { instanceId });
  }

  prepareInstanceMerge(targetInstance) {
    // Save local state
    const localState = this.getLocalState();
    
    // Begin transition
    this.send('begin_merge_transition', {
      fromInstance: this.instanceId,
      toInstance: targetInstance,
      state: localState
    });
  }

  getLocalState() {
    return {
      builds: Array.from(this.buildUpdateBuffer),
      position: this.getPlayerPosition(),
      inventory: this.getPlayerInventory()
    };
  }

  send(messageType, data) {
    if (this.connected) {
      this.socket.emit(messageType, {
        ...data,
        instanceId: this.instanceId,
        playerId: this.playerId,
        timestamp: Date.now()
      });
    } else {
      this.messageQueue.push({ type: messageType, data });
    }
  }

  flushMessageQueue() {
    while (this.messageQueue.length > 0) {
      const msg = this.messageQueue.shift();
      this.send(msg.type, msg.data);
    }
  }

  emit(event, data) {
    // Emit local events to game systems
    window.dispatchEvent(new CustomEvent(event, { detail: data }));
  }

  getPlayerPosition() {
    // Implement this method to get the player's current position
    throw new Error('Method not implemented.');
  }

  getPlayerInventory() {
    // Implement this method to get the player's current inventory
    throw new Error('Method not implemented.');
  }
}