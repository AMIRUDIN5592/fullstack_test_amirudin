"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PermissionsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const permission_request_entity_1 = require("../entities/permission-request.entity");
const documents_service_1 = require("../documents/documents.service");
const notifications_service_1 = require("../notifications/notifications.service");
const users_service_1 = require("../users/users.service");
const notification_entity_1 = require("../entities/notification.entity");
let PermissionsService = class PermissionsService {
    permissionRequestsRepository;
    documentsService;
    notificationsService;
    usersService;
    constructor(permissionRequestsRepository, documentsService, notificationsService, usersService) {
        this.permissionRequestsRepository = permissionRequestsRepository;
        this.documentsService = documentsService;
        this.notificationsService = notificationsService;
        this.usersService = usersService;
    }
    async create(createDto, user) {
        const document = await this.documentsService.findOne(createDto.documentId);
        const existingRequest = await this.permissionRequestsRepository.findOne({
            where: {
                documentId: createDto.documentId,
                status: permission_request_entity_1.RequestStatus.PENDING,
            },
        });
        if (existingRequest) {
            throw new common_1.BadRequestException('There is already a pending request for this document');
        }
        const permissionRequest = this.permissionRequestsRepository.create({
            requestType: createDto.requestType,
            reason: createDto.reason,
            documentId: createDto.documentId,
            requestedById: user.id,
        });
        const savedRequest = await this.permissionRequestsRepository.save(permissionRequest);
        if (createDto.requestType === permission_request_entity_1.RequestType.DELETE) {
            await this.documentsService.requestDelete(createDto.documentId, user);
        }
        const admins = await this.usersService.findAdmins();
        const actionType = createDto.requestType === permission_request_entity_1.RequestType.DELETE ? 'delete' : 'replace';
        await this.notificationsService.createForMultipleUsers(admins.map((admin) => admin.id), 'New Permission Request', `${user.name} has requested to ${actionType} document "${document.title}"`, notification_entity_1.NotificationType.PERMISSION_REQUESTED, {
            permissionRequestId: savedRequest.id,
            documentId: document.id,
            documentTitle: document.title,
            requestType: createDto.requestType,
        });
        return savedRequest;
    }
    async findAll(page = 1, limit = 10, status) {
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
    async findPending() {
        return this.permissionRequestsRepository.find({
            where: { status: permission_request_entity_1.RequestStatus.PENDING },
            order: { createdAt: 'DESC' },
            relations: ['document', 'requestedBy'],
        });
    }
    async findOne(id) {
        const request = await this.permissionRequestsRepository.findOne({
            where: { id },
            relations: ['document', 'requestedBy', 'processedBy'],
        });
        if (!request) {
            throw new common_1.NotFoundException('Permission request not found');
        }
        return request;
    }
    async approve(id, processDto, admin) {
        const request = await this.findOne(id);
        if (request.status !== permission_request_entity_1.RequestStatus.PENDING) {
            throw new common_1.BadRequestException('Request has already been processed');
        }
        request.status = permission_request_entity_1.RequestStatus.APPROVED;
        request.adminNote = processDto.adminNote || null;
        request.processedById = admin.id;
        request.processedAt = new Date();
        if (request.requestType === permission_request_entity_1.RequestType.DELETE) {
            await this.documentsService.approveDelete(request.documentId);
        }
        else if (request.requestType === permission_request_entity_1.RequestType.REPLACE) {
            await this.documentsService.approveReplace(request.documentId);
        }
        const savedRequest = await this.permissionRequestsRepository.save(request);
        const actionType = request.requestType === permission_request_entity_1.RequestType.DELETE ? 'delete' : 'replace';
        await this.notificationsService.create(request.requestedById, 'Permission Request Approved', `Your request to ${actionType} document "${request.document.title}" has been approved`, notification_entity_1.NotificationType.PERMISSION_APPROVED, {
            permissionRequestId: request.id,
            documentId: request.documentId,
            documentTitle: request.document.title,
        });
        return savedRequest;
    }
    async reject(id, processDto, admin) {
        const request = await this.findOne(id);
        if (request.status !== permission_request_entity_1.RequestStatus.PENDING) {
            throw new common_1.BadRequestException('Request has already been processed');
        }
        request.status = permission_request_entity_1.RequestStatus.REJECTED;
        request.adminNote = processDto.adminNote || null;
        request.processedById = admin.id;
        request.processedAt = new Date();
        await this.documentsService.rejectOperation(request.documentId);
        const savedRequest = await this.permissionRequestsRepository.save(request);
        const actionType = request.requestType === permission_request_entity_1.RequestType.DELETE ? 'delete' : 'replace';
        await this.notificationsService.create(request.requestedById, 'Permission Request Rejected', `Your request to ${actionType} document "${request.document.title}" has been rejected${processDto.adminNote ? `: ${processDto.adminNote}` : ''}`, notification_entity_1.NotificationType.PERMISSION_REJECTED, {
            permissionRequestId: request.id,
            documentId: request.documentId,
            documentTitle: request.document.title,
        });
        return savedRequest;
    }
    async findByUser(userId) {
        return this.permissionRequestsRepository.find({
            where: { requestedById: userId },
            order: { createdAt: 'DESC' },
            relations: ['document'],
        });
    }
};
exports.PermissionsService = PermissionsService;
exports.PermissionsService = PermissionsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(permission_request_entity_1.PermissionRequest)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        documents_service_1.DocumentsService,
        notifications_service_1.NotificationsService,
        users_service_1.UsersService])
], PermissionsService);
//# sourceMappingURL=permissions.service.js.map