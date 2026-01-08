import api from './api';
import type { Document, PaginatedResponse } from '@/types';

export interface CreateDocumentDto {
    title: string;
    description?: string;
}

export interface DocumentFilters {
    page?: number;
    limit?: number;
    search?: string;
    documentType?: string;
    status?: string;
}

export const documentsService = {
    async getAll(filters: DocumentFilters = {}): Promise<PaginatedResponse<Document>> {
        const params = new URLSearchParams();
        Object.entries(filters).forEach(([key, value]) => {
            if (value !== undefined && value !== '') {
                params.append(key, String(value));
            }
        });
        const response = await api.get<PaginatedResponse<Document>>(`/documents?${params}`);
        return response.data;
    },

    async getOne(id: string): Promise<Document> {
        const response = await api.get<Document>(`/documents/${id}`);
        return response.data;
    },

    async create(data: CreateDocumentDto, file: File): Promise<Document> {
        const formData = new FormData();
        formData.append('title', data.title);
        if (data.description) {
            formData.append('description', data.description);
        }
        formData.append('file', file);

        const response = await api.post<Document>('/documents', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    async update(id: string, data: Partial<CreateDocumentDto>): Promise<Document> {
        const response = await api.patch<Document>(`/documents/${id}`, data);
        return response.data;
    },

    async requestDelete(id: string): Promise<Document> {
        const response = await api.post<Document>(`/documents/${id}/request-delete`);
        return response.data;
    },

    async requestReplace(id: string, file: File): Promise<Document> {
        const formData = new FormData();
        formData.append('file', file);

        const response = await api.post<Document>(`/documents/${id}/request-replace`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },
};
