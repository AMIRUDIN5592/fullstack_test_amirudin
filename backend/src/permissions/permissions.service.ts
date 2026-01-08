import {
    Injectable,
    NotFoundException,
    BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
    PermissionRequest,
    RequestStatus,
    RequestType,
} from '../entities/permission-request.entity';
import { DocumentsService } from '../documents/documents.service';
import { NotificationsService } from '../notifications/notifications.service';
import { UsersService } from '../users/users.service';
import { NotificationType } from '../entities/notification.entity';
import { User } from '../entities/user.entity';
import { CreatePermissionRequestDto, ProcessPermissionRequestDto } from './dto/permission.dto';

@Injectable()
export class PermissionsService {
    constructor(
        @InjectRepository(PermissionRequest)
        private permissionRequestsRepository: Repository<PermissionRequest>,
        private documentsService: DocumentsService,
        private notificationsService: NotificationsService,
        private usersService: UsersService,
    ) { }

    async create(
        createDto: CreatePermissionRequestDto,
        user: User,
    ): Promise<PermissionRequest> {
        const document = await this.documentsService.findOne(createDto.documentId);

        // Check if there's already a pending request for this document
        const existingRequest = await this.permissionRequestsRepository.findOne({
            where: {
                documentId: createDto.documentId,
                status: RequestStatus.PENDING,
            },
        });

        if (existingRequest) {
            throw new BadRequestException('There is already a pending request for this document');
        }

        const permissionRequest = this.permissionRequestsRepository.create({
            requestType: createDto.requestType,
            reason: createDto.reason,
            documentId: createDto.documentId,
            requestedById: user.id,
        });

        const savedRequest = await this.permissionRequestsRepository.save(permissionRequest);

        // Update document status
        if (createDto.requestType === RequestType.DELETE) {
            await this.documentsService.requestDelete(createDto.documentId, user);
        }

        // Notify all admins
        const admins = await this.usersService.findAdmins();
        const actionType = createDto.requestType === RequestType.DELETE ? 'delete' : 'replace';

        await this.notificationsService.createForMultipleUsers(
            admins.map((admin) => admin.id),
            'New Permission Request',
            `${user.name} has requested to ${actionType} document "${document.title}"`,
            NotificationType.PERMISSION_REQUESTED,
            {
                permissionRequestId: savedRequest.id,
                documentId: document.id,
                documentTitle: document.title,
                requestType: createDto.requestType,
            },
        );

        return savedRequest;
    }

    async findAll(
        page = 1,
        limit = 10,
        status?: RequestStatus,
    ): Promise<{ requests: PermissionRequest[]; total: number }> {
        const where = status ? { status } : {};

        const [requests, total] = await this.permissionRequestsRepository.findAndCount({
            where,
            order: { createdAt: 'DESC' },
            skip: (page - 1) * limit,
            take: limit,
            relations: ['document', 'requestedBy', 'processedBy'],
        });

        return { requests, total };
    }

    async findPending(): Promise<PermissionRequest[]> {
        return this.permissionRequestsRepository.find({
            where: { status: RequestStatus.PENDING },
            order: { createdAt: 'DESC' },
            relations: ['document', 'requestedBy'],
        });
    }

    async findOne(id: string): Promise<PermissionRequest> {
        const request = await this.permissionRequestsRepository.findOne({
            where: { id },
            relations: ['document', 'requestedBy', 'processedBy'],
        });

        if (!request) {
            throw new NotFoundException('Permission request not found');
        }

        return request;
    }

    async approve(
        id: string,
        processDto: ProcessPermissionRequestDto,
        admin: User,
    ): Promise<PermissionRequest> {
        const request = await this.findOne(id);

        if (request.status !== RequestStatus.PENDING) {
            throw new BadRequestException('Request has already been processed');
        }

        request.status = RequestStatus.APPROVED;
        request.adminNote = processDto.adminNote || null;
        request.processedById = admin.id;
        request.processedAt = new Date();

        // Process the document operation
        if (request.requestType === RequestType.DELETE) {
            await this.documentsService.approveDelete(request.documentId);
        } else if (request.requestType === RequestType.REPLACE) {
            await this.documentsService.approveReplace(request.documentId);
        }

        const savedRequest = await this.permissionRequestsRepository.save(request);

        // Notify the requester
        const actionType = request.requestType === RequestType.DELETE ? 'delete' : 'replace';
        await this.notificationsService.create(
            request.requestedById,
            'Permission Request Approved',
            `Your request to ${actionType} document "${request.document.title}" has been approved`,
            NotificationType.PERMISSION_APPROVED,
            {
                permissionRequestId: request.id,
                documentId: request.documentId,
                documentTitle: request.document.title,
            },
        );

        return savedRequest;
    }

    async reject(
        id: string,
        processDto: ProcessPermissionRequestDto,
        admin: User,
    ): Promise<PermissionRequest> {
        const request = await this.findOne(id);

        if (request.status !== RequestStatus.PENDING) {
            throw new BadRequestException('Request has already been processed');
        }

        request.status = RequestStatus.REJECTED;
        request.adminNote = processDto.adminNote || null;
        request.processedById = admin.id;
        request.processedAt = new Date();

        // Reset document status
        await this.documentsService.rejectOperation(request.documentId);

        const savedRequest = await this.permissionRequestsRepository.save(request);

        // Notify the requester
        const actionType = request.requestType === RequestType.DELETE ? 'delete' : 'replace';
        await this.notificationsService.create(
            request.requestedById,
            'Permission Request Rejected',
            `Your request to ${actionType} document "${request.document.title}" has been rejected${processDto.adminNote ? `: ${processDto.adminNote}` : ''}`,
            NotificationType.PERMISSION_REJECTED,
            {
                permissionRequestId: request.id,
                documentId: request.documentId,
                documentTitle: request.document.title,
            },
        );

        return savedRequest;
    }

    async findByUser(userId: string): Promise<PermissionRequest[]> {
        return this.permissionRequestsRepository.find({
            where: { requestedById: userId },
            order: { createdAt: 'DESC' },
            relations: ['document'],
        });
    }
}
