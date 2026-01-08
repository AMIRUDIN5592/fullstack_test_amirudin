import {
    Injectable,
    NotFoundException,
    BadRequestException,
    ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, FindOptionsWhere, DataSource } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import * as fs from 'fs';
import * as path from 'path';
import { Document, DocumentStatus, DocumentType } from '../entities/document.entity';
import { User, UserRole } from '../entities/user.entity';
import {
    CreateDocumentDto,
    UpdateDocumentDto,
    DocumentFilterDto,
} from './dto/document.dto';

@Injectable()
export class DocumentsService {
    private readonly uploadDir: string;

    constructor(
        @InjectRepository(Document)
        private documentsRepository: Repository<Document>,
        private dataSource: DataSource,
    ) {
        this.uploadDir = process.env.UPLOAD_DIR || './uploads';
        if (!fs.existsSync(this.uploadDir)) {
            fs.mkdirSync(this.uploadDir, { recursive: true });
        }
    }

    async create(
        createDocumentDto: CreateDocumentDto,
        file: Express.Multer.File,
        user: User,
    ): Promise<Document> {
        const fileExtension = path.extname(file.originalname).toLowerCase();
        const fileName = `${uuidv4()}${fileExtension}`;
        const filePath = path.join(this.uploadDir, fileName);

        fs.writeFileSync(filePath, file.buffer);

        const documentType = this.getDocumentType(fileExtension);

        const document = this.documentsRepository.create({
            ...createDocumentDto,
            documentType: createDocumentDto.documentType || documentType,
            fileUrl: `/uploads/${fileName}`,
            originalFileName: file.originalname,
            mimeType: file.mimetype,
            fileSize: file.size,
            createdById: user.id,
        });

        return this.documentsRepository.save(document);
    }

    async findAll(
        page = 1,
        limit = 10,
        filters?: DocumentFilterDto,
        currentUser?: User,
    ): Promise<{ documents: Document[]; total: number; pages: number }> {
        const where: FindOptionsWhere<Document> = {};

        if (filters?.search) {
            where.title = Like(`%${filters.search}%`);
        }

        if (filters?.documentType) {
            where.documentType = filters.documentType;
        }

        if (filters?.status) {
            where.status = filters.status;
        }

        // Role-based filtering: USER can only see their own documents, ADMIN sees all
        if (currentUser && currentUser.role !== UserRole.ADMIN) {
            where.createdById = currentUser.id;
        } else if (filters?.createdById) {
            // Admin can still filter by specific user if needed
            where.createdById = filters.createdById;
        }

        const [documents, total] = await this.documentsRepository.findAndCount({
            where,
            order: { createdAt: 'DESC' },
            skip: (page - 1) * limit,
            take: limit,
        });

        return {
            documents,
            total,
            pages: Math.ceil(total / limit),
        };
    }

    async findOne(id: string, currentUser?: User): Promise<Document> {
        const document = await this.documentsRepository.findOne({
            where: { id },
            relations: ['createdBy', 'permissionRequests'],
        });

        if (!document) {
            throw new NotFoundException('Document not found');
        }

        // Access control: USER can only view their own documents, ADMIN can view all
        if (currentUser && currentUser.role !== UserRole.ADMIN && document.createdById !== currentUser.id) {
            throw new ForbiddenException('You do not have access to this document');
        }

        return document;
    }

    async update(
        id: string,
        updateDocumentDto: UpdateDocumentDto,
        user: User,
    ): Promise<Document> {
        const document = await this.findOne(id);

        this.checkDocumentOwnership(document, user);

        if (document.status !== DocumentStatus.ACTIVE) {
            throw new BadRequestException('Cannot update document with pending operations');
        }

        Object.assign(document, updateDocumentDto);
        return this.documentsRepository.save(document);
    }

    async requestReplace(
        id: string,
        file: Express.Multer.File,
        user: User,
    ): Promise<Document> {
        const document = await this.findOne(id);

        this.checkDocumentOwnership(document, user);

        if (document.status !== DocumentStatus.ACTIVE) {
            throw new BadRequestException('Document already has a pending operation');
        }

        const fileExtension = path.extname(file.originalname).toLowerCase();
        const fileName = `pending_${uuidv4()}${fileExtension}`;
        const filePath = path.join(this.uploadDir, fileName);

        fs.writeFileSync(filePath, file.buffer);

        document.pendingFileUrl = `/uploads/${fileName}`;
        document.status = DocumentStatus.PENDING_REPLACE;

        return this.documentsRepository.save(document);
    }

    async requestDelete(id: string, user: User): Promise<Document> {
        const document = await this.findOne(id);

        this.checkDocumentOwnership(document, user);

        if (document.status !== DocumentStatus.ACTIVE) {
            throw new BadRequestException('Document already has a pending operation');
        }

        document.status = DocumentStatus.PENDING_DELETE;

        return this.documentsRepository.save(document);
    }

    async approveReplace(id: string): Promise<Document> {
        // Use transaction for atomic operation
        return await this.dataSource.transaction(async (manager) => {
            const document = await manager.findOne(Document, {
                where: { id },
                relations: ['createdBy'],
            });

            if (!document) {
                throw new NotFoundException('Document not found');
            }

            if (document.status !== DocumentStatus.PENDING_REPLACE) {
                throw new BadRequestException('Document is not pending replace');
            }

            // Delete old file
            const oldFilePath = path.join(process.cwd(), document.fileUrl);
            if (fs.existsSync(oldFilePath)) {
                fs.unlinkSync(oldFilePath);
            }

            // Move pending file to main
            const pendingFileName = path.basename(document.pendingFileUrl || '');
            const newFileName = pendingFileName.replace('pending_', '');
            const pendingFilePath = path.join(this.uploadDir, pendingFileName);
            const newFilePath = path.join(this.uploadDir, newFileName);

            if (fs.existsSync(pendingFilePath)) {
                fs.renameSync(pendingFilePath, newFilePath);
            }

            document.fileUrl = `/uploads/${newFileName}`;
            document.pendingFileUrl = null as unknown as string;
            document.status = DocumentStatus.ACTIVE;
            document.version += 1;

            return manager.save(document);
        });
    }

    async approveDelete(id: string): Promise<void> {
        // Use transaction for atomic operation
        await this.dataSource.transaction(async (manager) => {
            const document = await manager.findOne(Document, {
                where: { id },
            });

            if (!document) {
                throw new NotFoundException('Document not found');
            }

            if (document.status !== DocumentStatus.PENDING_DELETE) {
                throw new BadRequestException('Document is not pending delete');
            }

            // Delete file
            const filePath = path.join(process.cwd(), document.fileUrl);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }

            await manager.remove(document);
        });
    }

    async rejectOperation(id: string): Promise<Document> {
        const document = await this.findOne(id);

        if (
            document.status !== DocumentStatus.PENDING_DELETE &&
            document.status !== DocumentStatus.PENDING_REPLACE
        ) {
            throw new BadRequestException('Document has no pending operation');
        }

        // If pending replace, delete the pending file
        if (document.status === DocumentStatus.PENDING_REPLACE && document.pendingFileUrl) {
            const pendingFilePath = path.join(process.cwd(), document.pendingFileUrl);
            if (fs.existsSync(pendingFilePath)) {
                fs.unlinkSync(pendingFilePath);
            }
            document.pendingFileUrl = null as unknown as string;
        }

        document.status = DocumentStatus.ACTIVE;

        return this.documentsRepository.save(document);
    }

    private checkDocumentOwnership(document: Document, user: User): void {
        if (document.createdById !== user.id && user.role !== UserRole.ADMIN) {
            throw new ForbiddenException('You can only modify your own documents');
        }
    }

    private getDocumentType(extension: string): DocumentType {
        const typeMap: Record<string, DocumentType> = {
            '.pdf': DocumentType.PDF,
            '.doc': DocumentType.DOC,
            '.docx': DocumentType.DOCX,
            '.xls': DocumentType.XLS,
            '.xlsx': DocumentType.XLSX,
            '.txt': DocumentType.TXT,
            '.jpg': DocumentType.IMAGE,
            '.jpeg': DocumentType.IMAGE,
            '.png': DocumentType.IMAGE,
            '.gif': DocumentType.IMAGE,
            '.webp': DocumentType.IMAGE,
        };

        return typeMap[extension] || DocumentType.OTHER;
    }
}
