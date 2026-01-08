import { DocumentsService } from './documents.service';
import { CreateDocumentDto, UpdateDocumentDto } from './dto/document.dto';
import { User } from '../entities/user.entity';
export declare class DocumentsController {
    private readonly documentsService;
    constructor(documentsService: DocumentsService);
    create(createDocumentDto: CreateDocumentDto, file: Express.Multer.File, user: User): Promise<import("../entities").Document>;
    findAll(page?: string, limit?: string, search?: string, documentType?: string, status?: string, user?: User): Promise<{
        documents: import("../entities").Document[];
        total: number;
        pages: number;
    }>;
    findOne(id: string, user: User): Promise<import("../entities").Document>;
    update(id: string, updateDocumentDto: UpdateDocumentDto, user: User): Promise<import("../entities").Document>;
    requestReplace(id: string, file: Express.Multer.File, user: User): Promise<import("../entities").Document>;
    requestDelete(id: string, user: User): Promise<import("../entities").Document>;
}
