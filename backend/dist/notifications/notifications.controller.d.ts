import { NotificationsService } from './notifications.service';
import { User } from '../entities/user.entity';
export declare class NotificationsController {
    private readonly notificationsService;
    constructor(notificationsService: NotificationsService);
    findAll(user: User, page?: string, limit?: string): Promise<{
        notifications: import("../entities").Notification[];
        total: number;
        unreadCount: number;
    }>;
    getUnreadCount(user: User): Promise<number>;
    markAsRead(id: string, user: User): Promise<import("../entities").Notification>;
    markAllAsRead(user: User): Promise<void>;
}
