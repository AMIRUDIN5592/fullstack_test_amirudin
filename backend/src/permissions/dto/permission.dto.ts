import { IsString, IsEnum, IsOptional } from 'class-validator';
import { RequestType } from '../../entities/permission-request.entity';

export class CreatePermissionRequestDto {
    @IsEnum(RequestType)
    requestType: RequestType;

    @IsString()
    reason: string;

    @IsString()
    documentId: string;
}

export class ProcessPermissionRequestDto {
    @IsOptional()
    @IsString()
    adminNote?: string;
}
