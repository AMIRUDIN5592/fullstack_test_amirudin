import { Repository } from 'typeorm';
import { Notification, NotificationType } from '../entities/notification.entity';
export declare class NotificationsService {
    private notificationsRepository;
    constructor(notificationsRepository: Repository<Notification>);
    create(userId: string, title: string, message: string, type: NotificationType, metadata?: Record<string, unknown>): Promise<Notification>;
    createForMultipleUsers(userIds: string[], title: string, message: string, type: NotificationType, metadata?: Record<string, unknown>): Promise<Notification[]>;
    findAllForUser(userId: string, page?: number, limit?: number): Promise<{
        notifications: Notification[];
        total: number;
        unreadCount: number;
    }>;
    markAsRead(id: string, userId: string): Promise<Notification>;
    markAllAsRead(userId: string): Promise<void>;
    getUnreadCount(userId: string): Promise<number>;
}
