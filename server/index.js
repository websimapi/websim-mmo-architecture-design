import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { WorldManager } from './world-manager.js';
import { DatabaseManager } from './database-manager.js';
import { BlockchainManager } from './blockchain-manager.js';
import { BuildSystem } from './build-system.js';
import { InstanceManager } from './instance-manager.js';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  pingTimeout: 60000,
  pingInterval: 25000
});

// Initialize core systems
const worldManager = new WorldManager();
const dbManager = new DatabaseManager();
const blockchainManager = new BlockchainManager();
const buildSystem = new BuildSystem();
const instanceManager = new InstanceManager(100); // 100 players per instance

// Serve static files
app.use(express.static('public'));

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  socket.on('join_game', async (playerData) => {
    try {
      // Find or create suitable instance
      const instance = await instanceManager.findSuitableInstance(playerData);
      
      // Add player to instance
      await instance.addPlayer(socket.id, playerData);
      
      // Join socket room for instance
      socket.join(instance.id);
      
      // Send success response with instance data
      socket.emit('join_success', {
        instanceId: instance.id,
        playerCount: instance.playerCount,
        builds: await instance.getBuilds(),
        neighbors: Array.from(instance.neighbors).map(n => ({
          id: n.id,
          playerCount: n.playerCount,
          position: n.position
        }))
      });
      
      // Broadcast player join to instance
      socket.to(instance.id).emit('player_joined', {
        playerId: socket.id,
        playerData
      });
    } catch (err) {
      socket.emit('join_error', err.message);
    }
  });

  socket.on('build_request', async (buildData) => {
    try {
      // Validate build request
      if (!buildSystem.validateBuild(buildData)) {
        throw new Error('Invalid build request');
      }
      
      // Get player's instance
      const instance = instanceManager.getPlayerInstance(socket.id);
      if (!instance) {
        throw new Error('Player not in instance');
      }
      
      // Process build request
      const result = await buildSystem.processBuild(socket.id, buildData, instance);
      
      // Broadcast build update to instance
      io.to(instance.id).emit('build_update', result);
      
      // Update build metrics
      await blockchainManager.trackBuildMetrics(result.id, {
        complexity: result.complexity,
        uniquePatterns: result.uniquePatterns,
        structuralIntegrity: result.structuralIntegrity
      });
      
      // Store build data
      await dbManager.storeBuild(result);
      
    } catch (err) {
      socket.emit('build_error', err.message);
    }
  });

  socket.on('instance_transition_request', async (data) => {
    try {
      const { targetInstanceId } = data;
      const currentInstance = instanceManager.getPlayerInstance(socket.id);
      const targetInstance = instanceManager.getInstance(targetInstanceId);
      
      if (!currentInstance || !targetInstance) {
        throw new Error('Invalid instance transition request');
      }
      
      // Check if target instance has capacity
      if (!targetInstance.hasCapacity()) {
        // Create new instance if needed
        const newInstance = await instanceManager.createInstance();
        await instanceManager.transitionPlayer(socket.id, currentInstance, newInstance);
        socket.emit('instance_transition', {
          fromInstance: currentInstance.id,
          toInstance: newInstance.id,
          position: newInstance.getEntryPosition()
        });
      } else {
        // Transition to target instance
        await instanceManager.transitionPlayer(socket.id, currentInstance, targetInstance);
        socket.emit('instance_transition', {
          fromInstance: currentInstance.id,
          toInstance: targetInstance.id,
          position: targetInstance.getEntryPosition()
        });
      }
    } catch (err) {
      socket.emit('transition_error', err.message);
    }
  });

  socket.on('disconnect', async () => {
    try {
      const instance = instanceManager.getPlayerInstance(socket.id);
      if (instance) {
        await instance.removePlayer(socket.id);
        
        // Check if instance should be merged
        if (instance.shouldMerge()) {
          const targetInstance = instanceManager.findMergeTarget(instance);
          if (targetInstance) {
            await instanceManager.mergeInstances(instance, targetInstance);
          }
        }
      }
    } catch (err) {
      console.error('Error handling disconnect:', err);
    }
  });
});

const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
  console.log(`Game server running on port ${PORT}`);
});

// Periodic instance management
setInterval(async () => {
  try {
    await instanceManager.optimizeInstances();
  } catch (err) {
    console.error('Error optimizing instances:', err);
  }
}, 60000); // Check every minute