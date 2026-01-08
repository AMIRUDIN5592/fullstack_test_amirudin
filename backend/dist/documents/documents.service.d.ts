import { Repository, DataSource } from 'typeorm';
import { Document } from '../entities/document.entity';
import { User } from '../entities/user.entity';
import { CreateDocumentDto, UpdateDocumentDto, DocumentFilterDto } from './dto/document.dto';
export declare class DocumentsService {
    private documentsRepository;
    private dataSource;
    private readonly uploadDir;
    constructor(documentsRepository: Repository<Document>, dataSource: DataSource);
    create(createDocumentDto: CreateDocumentDto, file: Express.Multer.File, user: User): Promise<Document>;
    findAll(page?: number, limit?: number, filters?: DocumentFilterDto, currentUser?: User): Promise<{
        documents: Document[];
        total: number;
        pages: number;
    }>;
    findOne(id: string, currentUser?: User): Promise<Document>;
    update(id: string, updateDocumentDto: UpdateDocumentDto, user: User): Promise<Document>;
    requestReplace(id: string, file: Express.Multer.File, user: User): Promise<Document>;
    requestDelete(id: string, user: User): Promise<Document>;
    approveReplace(id: string): Promise<Document>;
    approveDelete(id: string): Promise<void>;
    rejectOperation(id: string): Promise<Document>;
    private checkDocumentOwnership;
    private getDocumentType;
}
