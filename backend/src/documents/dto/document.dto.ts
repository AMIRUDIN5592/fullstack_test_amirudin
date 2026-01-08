import {
    IsString,
    IsOptional,
    IsEnum,
    MinLength,
    MaxLength,
} from 'class-validator';
import { DocumentType, DocumentStatus } from '../../entities/document.entity';

export class CreateDocumentDto {
    @IsString()
    @MinLength(2)
    @MaxLength(255)
    title: string;

    @IsOptional()
    @IsString()
    @MaxLength(1000)
    description?: string;

    @IsOptional()
    @IsEnum(DocumentType)
    documentType?: DocumentType;
}

export class UpdateDocumentDto {
    @IsOptional()
    @IsString()
    @MinLength(2)
    @MaxLength(255)
    title?: string;

    @IsOptional()
    @IsString()
    @MaxLength(1000)
    description?: string;

    @IsOptional()
    @IsEnum(DocumentType)
    documentType?: DocumentType;
}

export class ReplaceDocumentDto {
    @IsString()
    reason: string;
}

export class DeleteDocumentDto {
    @IsString()
    reason: string;
}

export class DocumentFilterDto {
    @IsOptional()
    @IsString()
    search?: string;

    @IsOptional()
    @IsEnum(DocumentType)
    documentType?: DocumentType;

    @IsOptional()
    @IsEnum(DocumentStatus)
    status?: DocumentStatus;

    @IsOptional()
    @IsString()
    createdById?: string;
}
