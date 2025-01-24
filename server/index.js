import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { WorldManager } from './world-manager.js';
import { DatabaseManager } from './database-manager.js';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer);

// Initialize core systems
const worldManager = new WorldManager();
const dbManager = new DatabaseManager();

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

  socket.on('disconnect', () => {
    worldManager.removePlayer(socket.id);
  });
});

const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
  console.log(`Game server running on port ${PORT}`);
});