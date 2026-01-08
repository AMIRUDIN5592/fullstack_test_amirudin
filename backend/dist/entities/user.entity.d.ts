import { Document } from './document.entity';
import { PermissionRequest } from './permission-request.entity';
import { Notification } from './notification.entity';
export declare enum UserRole {
    USER = "USER",
    ADMIN = "ADMIN"
}
export declare class User {
    id: string;
    email: string;
    password: string;
    name: string;
    role: UserRole;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    documents: Document[];
    permissionRequests: PermissionRequest[];
    notifications: Notification[];
}
