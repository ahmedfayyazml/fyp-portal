/* eslint-disable */
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors({ origin: process.env.NEXT_PUBLIC_APP_URL || '*' }));
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

io.on('connection', (socket) => {
  console.log('client connected:', socket.id);

  socket.on('join_room', (roomId) => {
    socket.join(roomId);
    console.log(`Socket ${socket.id} joined room ${roomId}`);
  });

  socket.on('send_message', async ({ senderId, receiverId, content, roomId }) => {
    io.to(roomId).emit('receive_message', { senderId, content, createdAt: new Date() });
    // Note: To persist this to MongoDB, the client directly makes a POST request to Next.js API,
    // or the Next.js API broadcasts this event. Based on spec, Next.js API persistence is handled separately or via fetch here.
    // Spec says: "POST to Next.js /api/messages to persist (use fetch with internal API key header)"
    try {
      if (process.env.NEXT_PUBLIC_APP_URL) {
        await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/messages/internal`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-internal-api-key': process.env.NEXT_INTERNAL_API_KEY || ''
          },
          body: JSON.stringify({ senderId, receiverId, content })
        });
      }
    } catch (err) {
      console.error("Failed to persist message:", err);
    }
  });

  socket.on('new_submission', ({ supervisorId, studentName, taskTitle }) => {
    io.to('supervisor_' + supervisorId).emit('new_submission', { studentName, taskTitle });
  });

  socket.on('disconnect', () => {
    console.log('client disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Socket server listening on port ${PORT}`);
});
