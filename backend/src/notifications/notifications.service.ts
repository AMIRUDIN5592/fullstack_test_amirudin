import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification, NotificationType } from '../entities/notification.entity';
import { User } from '../entities/user.entity';

@Injectable()
export class NotificationsService {
    constructor(
        @InjectRepository(Notification)
        private notificationsRepository: Repository<Notification>,
    ) { }

    async create(
        userId: string,
        title: string,
        message: string,
        type: NotificationType,
        metadata?: Record<string, unknown>,
    ): Promise<Notification> {
        const notification = this.notificationsRepository.create({
            userId,
            title,
            message,
            type,
            metadata,
        });

        return this.notificationsRepository.save(notification);
    }

    async createForMultipleUsers(
        userIds: string[],
        title: string,
        message: string,
        type: NotificationType,
        metadata?: Record<string, unknown>,
    ): Promise<Notification[]> {
        const notifications = userIds.map((userId) =>
            this.notificationsRepository.create({
                userId,
                title,
                message,
                type,
                metadata,
            }),
        );

        return this.notificationsRepository.save(notifications);
    }

    async findAllForUser(
        userId: string,
        page = 1,
        limit = 10,
    ): Promise<{ notifications: Notification[]; total: number; unreadCount: number }> {
        const [notifications, total] = await this.notificationsRepository.findAndCount({
            where: { userId },
            order: { createdAt: 'DESC' },
            skip: (page - 1) * limit,
            take: limit,
        });

        const unreadCount = await this.notificationsRepository.count({
            where: { userId, isRead: false },
        });

        return { notifications, total, unreadCount };
    }

    async markAsRead(id: string, userId: string): Promise<Notification> {
        const notification = await this.notificationsRepository.findOne({
            where: { id, userId },
        });

        if (!notification) {
            throw new Error('Notification not found');
        }

        notification.isRead = true;
        return this.notificationsRepository.save(notification);
    }

    async markAllAsRead(userId: string): Promise<void> {
        await this.notificationsRepository.update(
            { userId, isRead: false },
            { isRead: true },
        );
    }

    async getUnreadCount(userId: string): Promise<number> {
        return this.notificationsRepository.count({
            where: { userId, isRead: false },
        });
    }
}
