import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { WorldManager } from './world-manager.js';
import { DatabaseManager } from './database-manager.js';
import { BlockchainManager } from './blockchain-manager.js';
import { BuildSystem } from './build-system.js';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer);

// Initialize core systems
const worldManager = new WorldManager();
const dbManager = new DatabaseManager();
const blockchainManager = new BlockchainManager();
const buildSystem = new BuildSystem();

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  socket.on('join_game', async (playerData) => {
    try {
      const player = await worldManager.addPlayer(socket.id, playerData);
      socket.emit('join_success', player);
    } catch (err) {
      socket.emit('join_error', err.message);
    }
  });

  socket.on('build_request', async (buildData) => {
    try {
      const result = await buildSystem.processBuildRequest(socket.id, buildData);
      socket.emit('build_result', result);
      // Broadcast to other players in instance
      socket.to(buildData.instanceId).emit('build_update', result);
    } catch (err) {
      socket.emit('build_error', err.message);
    }
  });

  socket.on('mint_structure', async (structureData) => {
    try {
      const token = await blockchainManager.mintNFT(structureData);
      socket.emit('mint_success', token);
    } catch (err) {
      socket.emit('mint_error', err.message);
    }
  });

  socket.on('disconnect', () => {
    worldManager.removePlayer(socket.id);
  });
});

const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
  console.log(`Game server running on port ${PORT}`);
});