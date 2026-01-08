import api from './api';
import type { Notification, PaginatedResponse } from '@/types';

export const notificationsService = {
    async getAll(page = 1, limit = 10): Promise<PaginatedResponse<Notification>> {
        const response = await api.get<PaginatedResponse<Notification>>(`/notifications?page=${page}&limit=${limit}`);
        return response.data;
    },

    async getUnreadCount(): Promise<number> {
        const response = await api.get<number>('/notifications/unread-count');
        return response.data;
    },

    async markAsRead(id: string): Promise<Notification> {
        const response = await api.post<Notification>(`/notifications/${id}/read`);
        return response.data;
    },

    async markAllAsRead(): Promise<void> {
        await api.post('/notifications/read-all');
    },
};
