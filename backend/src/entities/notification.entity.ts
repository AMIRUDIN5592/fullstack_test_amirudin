import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    ManyToOne,
    JoinColumn,
} from 'typeorm';
import { User } from './user.entity';

export enum NotificationType {
    PERMISSION_REQUESTED = 'PERMISSION_REQUESTED',
    PERMISSION_APPROVED = 'PERMISSION_APPROVED',
    PERMISSION_REJECTED = 'PERMISSION_REJECTED',
    DOCUMENT_UPLOADED = 'DOCUMENT_UPLOADED',
    DOCUMENT_DELETED = 'DOCUMENT_DELETED',
    DOCUMENT_REPLACED = 'DOCUMENT_REPLACED',
}

@Entity('notifications')
export class Notification {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    title: string;

    @Column({ type: 'text' })
    message: string;

    @Column({
        type: 'enum',
        enum: NotificationType,
    })
    type: NotificationType;

    @Column({ default: false })
    isRead: boolean;

    @Column({ type: 'json', nullable: true })
    metadata: Record<string, unknown>;

    @ManyToOne(() => User, (user) => user.notifications, { eager: true })
    @JoinColumn({ name: 'userId' })
    user: User;

    @Column()
    userId: string;

    @CreateDateColumn()
    createdAt: Date;
}
