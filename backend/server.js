require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

// Middleware
app.use(cors());
app.use(express.json());

// Serve frontend files
app.use(express.static(path.join(__dirname, '../frontend')));
app.use('/js', express.static(path.join(__dirname, '../js')));

// Redirect root to index page
app.get('/', (req, res) => {
  res.redirect('/html/index.html');
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/mentors', require('./routes/mentors'));
app.use('/api/bookings', require('./routes/booking'));
app.use('/api/ai', require('./routes/ai'));

// Socket.io — Chat
const chatRooms = {};
io.on('connection', (socket) => {
  socket.on('join-room', ({ roomId, username }) => {
    socket.join(roomId);
    socket.username = username;
    socket.roomId = roomId;
    if (!chatRooms[roomId]) chatRooms[roomId] = [];
    socket.emit('chat-history', chatRooms[roomId]);
    io.to(roomId).emit('user-joined', { username, message: `${username} joined the chat` });
  });

  socket.on('send-message', ({ roomId, message, username }) => {
    const msg = { username, message, time: new Date().toLocaleTimeString() };
    if (!chatRooms[roomId]) chatRooms[roomId] = [];
    chatRooms[roomId].push(msg);
    io.to(roomId).emit('receive-message', msg);
  });

  socket.on('disconnect', () => {
    if (socket.roomId) {
      io.to(socket.roomId).emit('user-left', { username: socket.username });
    }
  });

  // WebRTC signaling for video
  socket.on('join-video-room', (roomId) => {
    socket.join('video-' + roomId);
    socket.to('video-' + roomId).emit('user-connected', socket.id);
  });
  socket.on('offer', ({ offer, to }) => io.to(to).emit('offer', { offer, from: socket.id }));
  socket.on('answer', ({ answer, to }) => io.to(to).emit('answer', { answer, from: socket.id }));
  socket.on('ice-candidate', ({ candidate, to }) => io.to(to).emit('ice-candidate', { candidate, from: socket.id }));
});

// MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(() => console.log('MongoDB offline — using mock data only'));

const PORT = process.env.PORT || 5000;
server.listen(PORT, '0.0.0.0', () => console.log(`GuruSetu server running on http://0.0.0.0:${PORT}`));