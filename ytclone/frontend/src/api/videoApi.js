import api from './axiosInstance';

export const getAllVideos = (params) => api.get('/videos', { params });

export const getVideoById = (videoId) => api.get(`/videos/${videoId}`);

export const publishVideo = (formData, config = {}) =>
    api.post('/videos', formData, { ...config, headers: { 'Content-Type': 'multipart/form-data' } });

export const updateVideo = (videoId, formData, config = {}) =>
    api.patch(`/videos/${videoId}`, formData, { ...config, headers: { 'Content-Type': 'multipart/form-data' } });

export const deleteVideo = (videoId) => api.delete(`/videos/${videoId}`);

export const togglePublishStatus = (videoId) => api.patch(`/videos/toggle/publish/${videoId}`);
