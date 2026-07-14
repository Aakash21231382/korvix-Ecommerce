import { createSlice } from '@reduxjs/toolkit';

const notificationSlice = createSlice({
  name: 'notification',
  initialState: {
    notifications: [],
    unreadCount: 0,
    loading: false,
  },
  reducers: {
    setNotifications: (state, action) => {
      state.notifications = action.payload.data;
      state.unreadCount   = action.payload.unread_count ?? 0;
    },
    markOneRead: (state, action) => {
      const notif = state.notifications.find((n) => n.id === action.payload);
      if (notif && !notif.is_read) {
        notif.is_read = true;
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
    },
    markAllReadLocal: (state) => {
      state.notifications = state.notifications.map((n) => ({ ...n, is_read: true }));
      state.unreadCount   = 0;
    },
    deleteNotificationLocal: (state, action) => {
      const notif = state.notifications.find((n) => n.id === action.payload);
      if (notif && !notif.is_read) state.unreadCount = Math.max(0, state.unreadCount - 1);
      state.notifications = state.notifications.filter((n) => n.id !== action.payload);
    },
    setNotifLoading: (state, action) => {
      state.loading = action.payload;
    },
  },
});

export const {
  setNotifications, markOneRead, markAllReadLocal,
  deleteNotificationLocal, setNotifLoading,
} = notificationSlice.actions;

export default notificationSlice.reducer;
