import { AuthService } from './auth.service';
import { LoginDto, RegisterDto, UpdateProfileDto, ChangePasswordDto } from './dto/auth.dto';
import { User } from '../entities/user.entity';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(registerDto: RegisterDto): Promise<import("./auth.service").AuthResponse>;
    login(loginDto: LoginDto): Promise<import("./auth.service").AuthResponse>;
    getProfile(user: User): {
        id: string;
        email: string;
        name: string;
        role: import("../entities/user.entity").UserRole;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        documents: import("../entities").Document[];
        permissionRequests: import("../entities").PermissionRequest[];
        notifications: import("../entities").Notification[];
    };
    updateProfile(user: User, updateProfileDto: UpdateProfileDto): Promise<Omit<User, "password">>;
    changePassword(user: User, changePasswordDto: ChangePasswordDto): Promise<{
        message: string;
    }>;
}
