export interface User {
    id: string;
    email: string;
    name: string;
    role: 'USER' | 'ADMIN';
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface Document {
    id: string;
    title: string;
    description: string | null;
    documentType: 'PDF' | 'DOC' | 'DOCX' | 'XLS' | 'XLSX' | 'TXT' | 'IMAGE' | 'OTHER';
    fileUrl: string;
    originalFileName: string;
    mimeType: string;
    fileSize: number;
    version: number;
    status: 'ACTIVE' | 'PENDING_DELETE' | 'PENDING_REPLACE';
    createdBy: User;
    createdById: string;
    createdAt: string;
    updatedAt: string;
}

export interface PermissionRequest {
    id: string;
    requestType: 'REPLACE' | 'DELETE';
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    reason: string;
    adminNote: string | null;
    document: Document;
    documentId: string;
    requestedBy: User;
    requestedById: string;
    processedBy: User | null;
    processedById: string | null;
    processedAt: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface Notification {
    id: string;
    title: string;
    message: string;
    type: 'PERMISSION_REQUESTED' | 'PERMISSION_APPROVED' | 'PERMISSION_REJECTED' | 'DOCUMENT_UPLOADED' | 'DOCUMENT_DELETED' | 'DOCUMENT_REPLACED';
    isRead: boolean;
    metadata: Record<string, unknown> | null;
    userId: string;
    createdAt: string;
}

export interface AuthResponse {
    user: User;
    accessToken: string;
}

export interface PaginatedResponse<T> {
    documents?: T[];
    requests?: T[];
    notifications?: T[];
    total: number;
    pages?: number;
    unreadCount?: number;
}
