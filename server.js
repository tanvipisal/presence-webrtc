const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(express.static(path.join(__dirname, 'public')));
app.get('/{*splat}', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

// One room, max 2 peers
const rooms = {};

io.on('connection', (socket) => {
  let currentRoom = null;

  socket.on('join', (roomId) => {
    if (!rooms[roomId]) rooms[roomId] = [];
    const room = rooms[roomId];

    if (room.length >= 2) {
      socket.emit('room-full');
      return;
    }

    room.push(socket.id);
    currentRoom = roomId;
    socket.join(roomId);

    const isInitiator = room.length === 2;
    socket.emit('joined', { isInitiator, peers: room.length });

    if (isInitiator) {
      // Tell the first peer someone joined
      socket.to(roomId).emit('peer-joined');
    }
  });

  // WebRTC signaling relay
  socket.on('offer', (data) => socket.to(currentRoom).emit('offer', data));
  socket.on('answer', (data) => socket.to(currentRoom).emit('answer', data));
  socket.on('ice-candidate', (data) => socket.to(currentRoom).emit('ice-candidate', data));

  // Presence mode sync
  socket.on('presence-request', () => socket.to(currentRoom).emit('presence-request'));
  socket.on('presence-accept', () => socket.to(currentRoom).emit('presence-accept'));
  socket.on('presence-decline', () => socket.to(currentRoom).emit('presence-decline'));
  socket.on('presence-exit', () => socket.to(currentRoom).emit('presence-exit'));
  socket.on('interaction', (data) => socket.to(currentRoom).emit('interaction', data));
  socket.on('env-change', (data) => socket.to(currentRoom).emit('env-change', data));

  socket.on('disconnect', () => {
    if (currentRoom && rooms[currentRoom]) {
      rooms[currentRoom] = rooms[currentRoom].filter(id => id !== socket.id);
      if (rooms[currentRoom].length === 0) delete rooms[currentRoom];
      socket.to(currentRoom).emit('peer-disconnected');
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Presence server running on port ${PORT}`));
