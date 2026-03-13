const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { setSocketIo } = require('../services/notificationService');

function initSocket(server) {
  const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_ORIGIN || '*',
      methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    },
  });

  io.on('connection', (socket) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.query?.token;
      if (!token) {
        socket.disconnect(true);
        return;
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const userId = decoded.id;

      socket.join(`user_${userId}`);

      socket.on('disconnect', () => {
        // no-op, rooms are cleaned up automatically
      });
    } catch (err) {
      socket.disconnect(true);
    }
  });

  setSocketIo(io);

  return io;
}

module.exports = {
  initSocket,
};

