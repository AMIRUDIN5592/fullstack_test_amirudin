import { RequestType } from '../../entities/permission-request.entity';
export declare class CreatePermissionRequestDto {
    requestType: RequestType;
    reason: string;
    documentId: string;
}
export declare class ProcessPermissionRequestDto {
    adminNote?: string;
}
