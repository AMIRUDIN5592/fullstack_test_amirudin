import { User } from './user.entity';
export declare enum NotificationType {
    PERMISSION_REQUESTED = "PERMISSION_REQUESTED",
    PERMISSION_APPROVED = "PERMISSION_APPROVED",
    PERMISSION_REJECTED = "PERMISSION_REJECTED",
    DOCUMENT_UPLOADED = "DOCUMENT_UPLOADED",
    DOCUMENT_DELETED = "DOCUMENT_DELETED",
    DOCUMENT_REPLACED = "DOCUMENT_REPLACED"
}
export declare class Notification {
    id: string;
    title: string;
    message: string;
    type: NotificationType;
    isRead: boolean;
    metadata: Record<string, unknown>;
    user: User;
    userId: string;
    createdAt: Date;
}
