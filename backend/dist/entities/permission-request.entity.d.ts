import { User } from './user.entity';
import { Document } from './document.entity';
export declare enum RequestType {
    REPLACE = "REPLACE",
    DELETE = "DELETE"
}
export declare enum RequestStatus {
    PENDING = "PENDING",
    APPROVED = "APPROVED",
    REJECTED = "REJECTED"
}
export declare class PermissionRequest {
    id: string;
    requestType: RequestType;
    status: RequestStatus;
    reason: string;
    adminNote: string | null;
    document: Document;
    documentId: string;
    requestedBy: User;
    requestedById: string;
    processedBy: User | null;
    processedById: string | null;
    processedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}
