import api from './axiosInstance';

export const getNotifications = () => api.get('/notifications');

export const markAsRead = (notificationId) => api.patch(`/notifications/${notificationId}`);

export const deleteNotification = (notificationId) => api.delete(`/notifications/${notificationId}`);

export const clearNotifications = () => api.delete('/notifications');
