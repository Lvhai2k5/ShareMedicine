const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const { sequelize } = require('./models');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const authRoutes = require('./routes/auth');
const medicineRoutes = require('./routes/medicine');
const shareRoutes = require('./routes/share');

app.use('/api/auth', authRoutes);
app.use('/api/medicines', medicineRoutes);
app.use('/api/shares', shareRoutes);

// Basic route
app.get('/', (req, res) => {
  res.send('ShareMed API is running');
});

// Socket.io for Real-time chat
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  // Join a chat room specific to a ShareRequest
  socket.on('join_room', (requestId) => {
    socket.join(`room_${requestId}`);
    console.log(`User joined room_${requestId}`);
  });

  // Handle incoming messages
  socket.on('send_message', async (data) => {
    // data = { requestId, senderId, content }
    const { Message } = require('./models');
    try {
      const newMessage = await Message.create({
        requestId: data.requestId,
        senderId: data.senderId,
        content: data.content
      });
      // Broadcast the message to everyone in the room
      io.to(`room_${data.requestId}`).emit('receive_message', newMessage);
    } catch (err) {
      console.error('Error saving message:', err);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;

sequelize.sync({ alter: true }).then(() => {
  console.log('Database synced');
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}).catch(err => {
  console.error('Database connection failed:', err);
});
