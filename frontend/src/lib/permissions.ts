import api from './api';
import type { PermissionRequest, PaginatedResponse } from '@/types';

export interface CreatePermissionRequestDto {
    requestType: 'REPLACE' | 'DELETE';
    reason: string;
    documentId: string;
}

export interface ProcessPermissionRequestDto {
    adminNote?: string;
}

export const permissionsService = {
    async getAll(page = 1, limit = 10, status?: string): Promise<PaginatedResponse<PermissionRequest>> {
        const params = new URLSearchParams({ page: String(page), limit: String(limit) });
        if (status) params.append('status', status);
        const response = await api.get<PaginatedResponse<PermissionRequest>>(`/permissions?${params}`);
        return response.data;
    },

    async getPending(): Promise<PermissionRequest[]> {
        const response = await api.get<PermissionRequest[]>('/permissions/pending');
        return response.data;
    },

    async getMyRequests(): Promise<PermissionRequest[]> {
        const response = await api.get<PermissionRequest[]>('/permissions/my-requests');
        return response.data;
    },

    async getOne(id: string): Promise<PermissionRequest> {
        const response = await api.get<PermissionRequest>(`/permissions/${id}`);
        return response.data;
    },

    async create(data: CreatePermissionRequestDto): Promise<PermissionRequest> {
        const response = await api.post<PermissionRequest>('/permissions', data);
        return response.data;
    },

    async approve(id: string, data: ProcessPermissionRequestDto = {}): Promise<PermissionRequest> {
        const response = await api.post<PermissionRequest>(`/permissions/${id}/approve`, data);
        return response.data;
    },

    async reject(id: string, data: ProcessPermissionRequestDto = {}): Promise<PermissionRequest> {
        const response = await api.post<PermissionRequest>(`/permissions/${id}/reject`, data);
        return response.data;
    },
};
