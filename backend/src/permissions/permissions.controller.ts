import {
    Controller,
    Get,
    Post,
    Body,
    Param,
    UseGuards,
    ParseUUIDPipe,
    Query,
} from '@nestjs/common';
import { PermissionsService } from './permissions.service';
import { CreatePermissionRequestDto, ProcessPermissionRequestDto } from './dto/permission.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole, User } from '../entities/user.entity';
import { RequestStatus } from '../entities/permission-request.entity';

@Controller('permissions')
@UseGuards(JwtAuthGuard)
export class PermissionsController {
    constructor(private readonly permissionsService: PermissionsService) { }

    @Post()
    create(
        @Body() createDto: CreatePermissionRequestDto,
        @CurrentUser() user: User,
    ) {
        return this.permissionsService.create(createDto, user);
    }

    @Get()
    @UseGuards(RolesGuard)
    @Roles(UserRole.ADMIN)
    findAll(
        @Query('page') page?: string,
        @Query('limit') limit?: string,
        @Query('status') status?: RequestStatus,
    ) {
        return this.permissionsService.findAll(
            page ? parseInt(page, 10) : 1,
            limit ? parseInt(limit, 10) : 10,
            status,
        );
    }

    @Get('pending')
    @UseGuards(RolesGuard)
    @Roles(UserRole.ADMIN)
    findPending() {
        return this.permissionsService.findPending();
    }

    @Get('my-requests')
    findMyRequests(@CurrentUser() user: User) {
        return this.permissionsService.findByUser(user.id);
    }

    @Get(':id')
    findOne(@Param('id', ParseUUIDPipe) id: string) {
        return this.permissionsService.findOne(id);
    }

    @Post(':id/approve')
    @UseGuards(RolesGuard)
    @Roles(UserRole.ADMIN)
    approve(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() processDto: ProcessPermissionRequestDto,
        @CurrentUser() user: User,
    ) {
        return this.permissionsService.approve(id, processDto, user);
    }

    @Post(':id/reject')
    @UseGuards(RolesGuard)
    @Roles(UserRole.ADMIN)
    reject(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() processDto: ProcessPermissionRequestDto,
        @CurrentUser() user: User,
    ) {
        return this.permissionsService.reject(id, processDto, user);
    }
}
