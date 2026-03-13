const prisma = require('../config/db');

exports.getNotifications = async (req, res) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
    });

    return res.json(notifications);
  } catch (err) {
    return res.status(500).json({ message: 'Internal server error' });
  }
};

exports.markAllRead = async (req, res) => {
  try {
    await prisma.notification.updateMany({
      where: {
        userId: req.user.id,
        isRead: false,
      },
      data: { isRead: true },
    });

    return res.json({ message: 'Notifications marked as read' });
  } catch (err) {
    return res.status(500).json({ message: 'Internal server error' });
  }
};

