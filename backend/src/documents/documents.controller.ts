import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    UseGuards,
    UseInterceptors,
    UploadedFile,
    ParseUUIDPipe,
    Query,
    ParseFilePipe,
    MaxFileSizeValidator,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { DocumentsService } from './documents.service';
import { CreateDocumentDto, UpdateDocumentDto, DocumentFilterDto } from './dto/document.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../entities/user.entity';

@Controller('documents')
@UseGuards(JwtAuthGuard)
export class DocumentsController {
    constructor(private readonly documentsService: DocumentsService) { }

    @Post()
    @UseInterceptors(FileInterceptor('file'))
    create(
        @Body() createDocumentDto: CreateDocumentDto,
        @UploadedFile(
            new ParseFilePipe({
                validators: [
                    new MaxFileSizeValidator({ maxSize: 50 * 1024 * 1024 }), // 50MB
                ],
            }),
        )
        file: Express.Multer.File,
        @CurrentUser() user: User,
    ) {
        return this.documentsService.create(createDocumentDto, file, user);
    }

    @Get()
    findAll(
        @Query('page') page?: string,
        @Query('limit') limit?: string,
        @Query('search') search?: string,
        @Query('documentType') documentType?: string,
        @Query('status') status?: string,
        @CurrentUser() user?: User,
    ) {
        const filters: DocumentFilterDto = {};
        if (search) filters.search = search;
        if (documentType) filters.documentType = documentType as any;
        if (status) filters.status = status as any;

        return this.documentsService.findAll(
            page ? parseInt(page, 10) : 1,
            limit ? parseInt(limit, 10) : 10,
            filters,
            user,
        );
    }

    @Get(':id')
    findOne(
        @Param('id', ParseUUIDPipe) id: string,
        @CurrentUser() user: User,
    ) {
        return this.documentsService.findOne(id, user);
    }

    @Patch(':id')
    update(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() updateDocumentDto: UpdateDocumentDto,
        @CurrentUser() user: User,
    ) {
        return this.documentsService.update(id, updateDocumentDto, user);
    }

    @Post(':id/request-replace')
    @UseInterceptors(FileInterceptor('file'))
    requestReplace(
        @Param('id', ParseUUIDPipe) id: string,
        @UploadedFile(
            new ParseFilePipe({
                validators: [
                    new MaxFileSizeValidator({ maxSize: 50 * 1024 * 1024 }),
                ],
            }),
        )
        file: Express.Multer.File,
        @CurrentUser() user: User,
    ) {
        return this.documentsService.requestReplace(id, file, user);
    }

    @Post(':id/request-delete')
    requestDelete(
        @Param('id', ParseUUIDPipe) id: string,
        @CurrentUser() user: User,
    ) {
        return this.documentsService.requestDelete(id, user);
    }
}
