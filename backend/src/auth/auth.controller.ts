import { Controller, Post, Body, Get, UseGuards, Patch } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto, UpdateProfileDto, ChangePasswordDto } from './dto/auth.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../entities/user.entity';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    @Post('register')
    register(@Body() registerDto: RegisterDto) {
        return this.authService.register(registerDto);
    }

    @Post('login')
    login(@Body() loginDto: LoginDto) {
        return this.authService.login(loginDto);
    }

    @Get('me')
    @UseGuards(JwtAuthGuard)
    getProfile(@CurrentUser() user: User) {
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
    }

    @Patch('profile')
    @UseGuards(JwtAuthGuard)
    updateProfile(@CurrentUser() user: User, @Body() updateProfileDto: UpdateProfileDto) {
        return this.authService.updateProfile(user.id, updateProfileDto.name);
    }

    @Post('change-password')
    @UseGuards(JwtAuthGuard)
    changePassword(@CurrentUser() user: User, @Body() changePasswordDto: ChangePasswordDto) {
        return this.authService.changePassword(
            user.id,
            changePasswordDto.currentPassword,
            changePasswordDto.newPassword,
        );
    }
}
