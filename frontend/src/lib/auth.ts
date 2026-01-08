import api from './api';
import type { AuthResponse, User } from '@/types';

export const authService = {
    async login(email: string, password: string): Promise<AuthResponse> {
        const response = await api.post<AuthResponse>('/auth/login', { email, password });
        return response.data;
    },

    async register(email: string, password: string, name: string): Promise<AuthResponse> {
        const response = await api.post<AuthResponse>('/auth/register', { email, password, name });
        return response.data;
    },

    async getProfile(): Promise<User> {
        const response = await api.get<User>('/auth/me');
        return response.data;
    },

    async updateProfile(name: string): Promise<User> {
        const response = await api.patch<User>('/auth/profile', { name });
        return response.data;
    },

    async changePassword(currentPassword: string, newPassword: string): Promise<{ message: string }> {
        const response = await api.post<{ message: string }>('/auth/change-password', {
            currentPassword,
            newPassword,
        });
        return response.data;
    },
};
