const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(express.static(path.join(__dirname, 'public')));
app.get('/{*splat}', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

const rooms = {};

io.on('connection', (socket) => {
  let currentRoom = null;
  let role = null; // 'caller' or 'receiver'

  socket.on('join', ({ roomId, asRole }) => {
    if (!rooms[roomId]) rooms[roomId] = { caller: null, receiver: null };
    const room = rooms[roomId];

    if (asRole === 'caller' && !room.caller) {
      room.caller = socket.id;
      role = 'caller';
    } else if (asRole === 'receiver' && !room.receiver) {
      room.receiver = socket.id;
      role = 'receiver';
    } else if (!room.caller) {
      room.caller = socket.id;
      role = 'caller';
    } else if (!room.receiver) {
      room.receiver = socket.id;
      role = 'receiver';
    } else {
      socket.emit('room-full');
      return;
    }

    currentRoom = roomId;
    socket.join(roomId);

    const peerCount = (room.caller ? 1 : 0) + (room.receiver ? 1 : 0);
    socket.emit('joined', { role, peers: peerCount });

    if (peerCount === 2) {
      socket.to(roomId).emit('peer-joined', { peerRole: role });
    }
  });

  // WebRTC signaling relay
  socket.on('offer', (data) => socket.to(currentRoom).emit('offer', data));
  socket.on('answer', (data) => socket.to(currentRoom).emit('answer', data));
  socket.on('ice-candidate', (data) => socket.to(currentRoom).emit('ice-candidate', data));

  // Orientation data from receiver → caller
  socket.on('orientation', (data) => socket.to(currentRoom).emit('orientation', data));

  // Presence mode (caller-only action)
  socket.on('enter-space', () => socket.to(currentRoom).emit('caller-entered-space'));
  socket.on('exit-space', () => socket.to(currentRoom).emit('caller-exited-space'));

  socket.on('disconnect', () => {
    if (currentRoom && rooms[currentRoom]) {
      const room = rooms[currentRoom];
      if (room.caller === socket.id) room.caller = null;
      if (room.receiver === socket.id) room.receiver = null;
      if (!room.caller && !room.receiver) delete rooms[currentRoom];
      socket.to(currentRoom).emit('peer-disconnected');
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Presence server on port ${PORT}`));
