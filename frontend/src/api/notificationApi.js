import axiosInstance from './axiosInstance';

export const notificationApi = {
  // Get Notifications (🔒 Protected)
  getNotifications: (params) => {
    return axiosInstance.get('/notifications', { params });
  },

  // Mark Single Notification as Read (🔒 Protected)
  markAsRead: (id) => {
    return axiosInstance.patch(`/notifications/${id}/read`);
  },

  // Mark All Notifications as Read (🔒 Protected)
  markAllAsRead: () => {
    return axiosInstance.patch('/notifications/read-all');
  },

  // Delete Notification (🔒 Protected)
  deleteNotification: (id) => {
    return axiosInstance.delete(`/notifications/${id}`);
  }
};