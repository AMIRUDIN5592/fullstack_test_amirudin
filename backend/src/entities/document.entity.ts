import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    OneToMany,
    JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { PermissionRequest } from './permission-request.entity';

export enum DocumentStatus {
    ACTIVE = 'ACTIVE',
    PENDING_DELETE = 'PENDING_DELETE',
    PENDING_REPLACE = 'PENDING_REPLACE',
}

export enum DocumentType {
    PDF = 'PDF',
    DOC = 'DOC',
    DOCX = 'DOCX',
    XLS = 'XLS',
    XLSX = 'XLSX',
    TXT = 'TXT',
    IMAGE = 'IMAGE',
    OTHER = 'OTHER',
}

@Entity('documents')
export class Document {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    title: string;

    @Column({ type: 'text', nullable: true })
    description: string;

    @Column({
        type: 'enum',
        enum: DocumentType,
        default: DocumentType.OTHER,
    })
    documentType: DocumentType;

    @Column()
    fileUrl: string;

    @Column()
    originalFileName: string;

    @Column()
    mimeType: string;

    @Column({ type: 'bigint' })
    fileSize: number;

    @Column({ default: 1 })
    version: number;

    @Column({
        type: 'enum',
        enum: DocumentStatus,
        default: DocumentStatus.ACTIVE,
    })
    status: DocumentStatus;

    @Column({ nullable: true })
    pendingFileUrl: string;

    @ManyToOne(() => User, (user) => user.documents, { eager: true })
    @JoinColumn({ name: 'createdById' })
    createdBy: User;

    @Column()
    createdById: string;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @OneToMany(() => PermissionRequest, (request) => request.document)
    permissionRequests: PermissionRequest[];
}
