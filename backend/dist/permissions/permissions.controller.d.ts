import { PermissionsService } from './permissions.service';
import { CreatePermissionRequestDto, ProcessPermissionRequestDto } from './dto/permission.dto';
import { User } from '../entities/user.entity';
import { RequestStatus } from '../entities/permission-request.entity';
export declare class PermissionsController {
    private readonly permissionsService;
    constructor(permissionsService: PermissionsService);
    create(createDto: CreatePermissionRequestDto, user: User): Promise<import("../entities/permission-request.entity").PermissionRequest>;
    findAll(page?: string, limit?: string, status?: RequestStatus): Promise<{
        requests: import("../entities/permission-request.entity").PermissionRequest[];
        total: number;
    }>;
    findPending(): Promise<import("../entities/permission-request.entity").PermissionRequest[]>;
    findMyRequests(user: User): Promise<import("../entities/permission-request.entity").PermissionRequest[]>;
    findOne(id: string): Promise<import("../entities/permission-request.entity").PermissionRequest>;
    approve(id: string, processDto: ProcessPermissionRequestDto, user: User): Promise<import("../entities/permission-request.entity").PermissionRequest>;
    reject(id: string, processDto: ProcessPermissionRequestDto, user: User): Promise<import("../entities/permission-request.entity").PermissionRequest>;
}
