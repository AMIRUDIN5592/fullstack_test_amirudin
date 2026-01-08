import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Document } from './document.entity';

export enum RequestType {
    REPLACE = 'REPLACE',
    DELETE = 'DELETE',
}

export enum RequestStatus {
    PENDING = 'PENDING',
    APPROVED = 'APPROVED',
    REJECTED = 'REJECTED',
}

@Entity('permission_requests')
export class PermissionRequest {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({
        type: 'enum',
        enum: RequestType,
    })
    requestType: RequestType;

    @Column({
        type: 'enum',
        enum: RequestStatus,
        default: RequestStatus.PENDING,
    })
    status: RequestStatus;

    @Column({ type: 'text', nullable: true })
    reason: string;

    @Column({ type: 'text', nullable: true })
    adminNote: string | null;

    @ManyToOne(() => Document, (document) => document.permissionRequests, {
        eager: true,
    })
    @JoinColumn({ name: 'documentId' })
    document: Document;

    @Column()
    documentId: string;

    @ManyToOne(() => User, (user) => user.permissionRequests, { eager: true })
    @JoinColumn({ name: 'requestedById' })
    requestedBy: User;

    @Column()
    requestedById: string;

    @ManyToOne(() => User, { nullable: true, eager: true })
    @JoinColumn({ name: 'processedById' })
    processedBy: User | null;

    @Column({ nullable: true })
    processedById: string | null;

    @Column({ type: 'timestamp', nullable: true })
    processedAt: Date | null;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
