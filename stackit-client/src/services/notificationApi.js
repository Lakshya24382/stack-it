import { api } from './api';

export const notificationApi = {
  getNotifications: () => api.get('/notifications'),
  markAllRead: () => api.patch('/notifications/read'),
};
