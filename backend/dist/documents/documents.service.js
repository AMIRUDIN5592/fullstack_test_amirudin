"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DocumentsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const uuid_1 = require("uuid");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const document_entity_1 = require("../entities/document.entity");
const user_entity_1 = require("../entities/user.entity");
let DocumentsService = class DocumentsService {
    documentsRepository;
    dataSource;
    uploadDir;
    constructor(documentsRepository, dataSource) {
        this.documentsRepository = documentsRepository;
        this.dataSource = dataSource;
        this.uploadDir = process.env.UPLOAD_DIR || './uploads';
        if (!fs.existsSync(this.uploadDir)) {
            fs.mkdirSync(this.uploadDir, { recursive: true });
        }
    }
    async create(createDocumentDto, file, user) {
        const fileExtension = path.extname(file.originalname).toLowerCase();
        const fileName = `${(0, uuid_1.v4)()}${fileExtension}`;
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
    async findAll(page = 1, limit = 10, filters, currentUser) {
        const where = {};
        if (filters?.search) {
            where.title = (0, typeorm_2.Like)(`%${filters.search}%`);
        }
        if (filters?.documentType) {
            where.documentType = filters.documentType;
        }
        if (filters?.status) {
            where.status = filters.status;
        }
        if (currentUser && currentUser.role !== user_entity_1.UserRole.ADMIN) {
            where.createdById = currentUser.id;
        }
        else if (filters?.createdById) {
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
    async findOne(id, currentUser) {
        const document = await this.documentsRepository.findOne({
            where: { id },
            relations: ['createdBy', 'permissionRequests'],
        });
        if (!document) {
            throw new common_1.NotFoundException('Document not found');
        }
        if (currentUser && currentUser.role !== user_entity_1.UserRole.ADMIN && document.createdById !== currentUser.id) {
            throw new common_1.ForbiddenException('You do not have access to this document');
        }
        return document;
    }
    async update(id, updateDocumentDto, user) {
        const document = await this.findOne(id);
        this.checkDocumentOwnership(document, user);
        if (document.status !== document_entity_1.DocumentStatus.ACTIVE) {
            throw new common_1.BadRequestException('Cannot update document with pending operations');
        }
        Object.assign(document, updateDocumentDto);
        return this.documentsRepository.save(document);
    }
    async requestReplace(id, file, user) {
        const document = await this.findOne(id);
        this.checkDocumentOwnership(document, user);
        if (document.status !== document_entity_1.DocumentStatus.ACTIVE) {
            throw new common_1.BadRequestException('Document already has a pending operation');
        }
        const fileExtension = path.extname(file.originalname).toLowerCase();
        const fileName = `pending_${(0, uuid_1.v4)()}${fileExtension}`;
        const filePath = path.join(this.uploadDir, fileName);
        fs.writeFileSync(filePath, file.buffer);
        document.pendingFileUrl = `/uploads/${fileName}`;
        document.status = document_entity_1.DocumentStatus.PENDING_REPLACE;
        return this.documentsRepository.save(document);
    }
    async requestDelete(id, user) {
        const document = await this.findOne(id);
        this.checkDocumentOwnership(document, user);
        if (document.status !== document_entity_1.DocumentStatus.ACTIVE) {
            throw new common_1.BadRequestException('Document already has a pending operation');
        }
        document.status = document_entity_1.DocumentStatus.PENDING_DELETE;
        return this.documentsRepository.save(document);
    }
    async approveReplace(id) {
        return await this.dataSource.transaction(async (manager) => {
            const document = await manager.findOne(document_entity_1.Document, {
                where: { id },
                relations: ['createdBy'],
            });
            if (!document) {
                throw new common_1.NotFoundException('Document not found');
            }
            if (document.status !== document_entity_1.DocumentStatus.PENDING_REPLACE) {
                throw new common_1.BadRequestException('Document is not pending replace');
            }
            const oldFilePath = path.join(process.cwd(), document.fileUrl);
            if (fs.existsSync(oldFilePath)) {
                fs.unlinkSync(oldFilePath);
            }
            const pendingFileName = path.basename(document.pendingFileUrl || '');
            const newFileName = pendingFileName.replace('pending_', '');
            const pendingFilePath = path.join(this.uploadDir, pendingFileName);
            const newFilePath = path.join(this.uploadDir, newFileName);
            if (fs.existsSync(pendingFilePath)) {
                fs.renameSync(pendingFilePath, newFilePath);
            }
            document.fileUrl = `/uploads/${newFileName}`;
            document.pendingFileUrl = null;
            document.status = document_entity_1.DocumentStatus.ACTIVE;
            document.version += 1;
            return manager.save(document);
        });
    }
    async approveDelete(id) {
        await this.dataSource.transaction(async (manager) => {
            const document = await manager.findOne(document_entity_1.Document, {
                where: { id },
            });
            if (!document) {
                throw new common_1.NotFoundException('Document not found');
            }
            if (document.status !== document_entity_1.DocumentStatus.PENDING_DELETE) {
                throw new common_1.BadRequestException('Document is not pending delete');
            }
            const filePath = path.join(process.cwd(), document.fileUrl);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
            await manager.remove(document);
        });
    }
    async rejectOperation(id) {
        const document = await this.findOne(id);
        if (document.status !== document_entity_1.DocumentStatus.PENDING_DELETE &&
            document.status !== document_entity_1.DocumentStatus.PENDING_REPLACE) {
            throw new common_1.BadRequestException('Document has no pending operation');
        }
        if (document.status === document_entity_1.DocumentStatus.PENDING_REPLACE && document.pendingFileUrl) {
            const pendingFilePath = path.join(process.cwd(), document.pendingFileUrl);
            if (fs.existsSync(pendingFilePath)) {
                fs.unlinkSync(pendingFilePath);
            }
            document.pendingFileUrl = null;
        }
        document.status = document_entity_1.DocumentStatus.ACTIVE;
        return this.documentsRepository.save(document);
    }
    checkDocumentOwnership(document, user) {
        if (document.createdById !== user.id && user.role !== user_entity_1.UserRole.ADMIN) {
            throw new common_1.ForbiddenException('You can only modify your own documents');
        }
    }
    getDocumentType(extension) {
        const typeMap = {
            '.pdf': document_entity_1.DocumentType.PDF,
            '.doc': document_entity_1.DocumentType.DOC,
            '.docx': document_entity_1.DocumentType.DOCX,
            '.xls': document_entity_1.DocumentType.XLS,
            '.xlsx': document_entity_1.DocumentType.XLSX,
            '.txt': document_entity_1.DocumentType.TXT,
            '.jpg': document_entity_1.DocumentType.IMAGE,
            '.jpeg': document_entity_1.DocumentType.IMAGE,
            '.png': document_entity_1.DocumentType.IMAGE,
            '.gif': document_entity_1.DocumentType.IMAGE,
            '.webp': document_entity_1.DocumentType.IMAGE,
        };
        return typeMap[extension] || document_entity_1.DocumentType.OTHER;
    }
};
exports.DocumentsService = DocumentsService;
exports.DocumentsService = DocumentsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(document_entity_1.Document)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.DataSource])
], DocumentsService);
//# sourceMappingURL=documents.service.js.map