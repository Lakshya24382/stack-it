const prisma = require('../config/db');

let ioInstance = null;

function setSocketIo(io) {
  ioInstance = io;
}

async function createNotification({ userId, type, message }) {
  const notification = await prisma.notification.create({
    data: {
      userId,
      type,
      message,
    },
  });

  if (ioInstance) {
    ioInstance.to(`user_${userId}`).emit('notification', notification);
  }

  return notification;
}

module.exports = {
  setSocketIo,
  createNotification,
};

