import { DocumentType, DocumentStatus } from '../../entities/document.entity';
export declare class CreateDocumentDto {
    title: string;
    description?: string;
    documentType?: DocumentType;
}
export declare class UpdateDocumentDto {
    title?: string;
    description?: string;
    documentType?: DocumentType;
}
export declare class ReplaceDocumentDto {
    reason: string;
}
export declare class DeleteDocumentDto {
    reason: string;
}
export declare class DocumentFilterDto {
    search?: string;
    documentType?: DocumentType;
    status?: DocumentStatus;
    createdById?: string;
}
