import { Repository } from 'typeorm';
import { PermissionRequest, RequestStatus } from '../entities/permission-request.entity';
import { DocumentsService } from '../documents/documents.service';
import { NotificationsService } from '../notifications/notifications.service';
import { UsersService } from '../users/users.service';
import { User } from '../entities/user.entity';
import { CreatePermissionRequestDto, ProcessPermissionRequestDto } from './dto/permission.dto';
export declare class PermissionsService {
    private permissionRequestsRepository;
    private documentsService;
    private notificationsService;
    private usersService;
    constructor(permissionRequestsRepository: Repository<PermissionRequest>, documentsService: DocumentsService, notificationsService: NotificationsService, usersService: UsersService);
    create(createDto: CreatePermissionRequestDto, user: User): Promise<PermissionRequest>;
    findAll(page?: number, limit?: number, status?: RequestStatus): Promise<{
        requests: PermissionRequest[];
        total: number;
    }>;
    findPending(): Promise<PermissionRequest[]>;
    findOne(id: string): Promise<PermissionRequest>;
    approve(id: string, processDto: ProcessPermissionRequestDto, admin: User): Promise<PermissionRequest>;
    reject(id: string, processDto: ProcessPermissionRequestDto, admin: User): Promise<PermissionRequest>;
    findByUser(userId: string): Promise<PermissionRequest[]>;
}
