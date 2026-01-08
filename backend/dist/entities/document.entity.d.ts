import { User } from './user.entity';
import { PermissionRequest } from './permission-request.entity';
export declare enum DocumentStatus {
    ACTIVE = "ACTIVE",
    PENDING_DELETE = "PENDING_DELETE",
    PENDING_REPLACE = "PENDING_REPLACE"
}
export declare enum DocumentType {
    PDF = "PDF",
    DOC = "DOC",
    DOCX = "DOCX",
    XLS = "XLS",
    XLSX = "XLSX",
    TXT = "TXT",
    IMAGE = "IMAGE",
    OTHER = "OTHER"
}
export declare class Document {
    id: string;
    title: string;
    description: string;
    documentType: DocumentType;
    fileUrl: string;
    originalFileName: string;
    mimeType: string;
    fileSize: number;
    version: number;
    status: DocumentStatus;
    pendingFileUrl: string;
    createdBy: User;
    createdById: string;
    createdAt: Date;
    updatedAt: Date;
    permissionRequests: PermissionRequest[];
}
