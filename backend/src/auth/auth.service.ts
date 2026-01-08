import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';
import { User } from '../entities/user.entity';

export interface AuthResponse {
    user: Omit<User, 'password'>;
    accessToken: string;
}

@Injectable()
export class AuthService {
    constructor(
        private usersService: UsersService,
        private jwtService: JwtService,
    ) { }

    async register(registerDto: RegisterDto): Promise<AuthResponse> {
        const user = await this.usersService.create({
            email: registerDto.email,
            password: registerDto.password,
            name: registerDto.name,
        });

        const accessToken = this.generateToken(user);

        const { password, ...userWithoutPassword } = user;
        return {
            user: userWithoutPassword as Omit<User, 'password'>,
            accessToken,
        };
    }

    async login(loginDto: LoginDto): Promise<AuthResponse> {
        const user = await this.usersService.findByEmail(loginDto.email);

        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const isPasswordValid = await this.usersService.validatePassword(
            user,
            loginDto.password,
        );

        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid credentials');
        }

        if (!user.isActive) {
            throw new UnauthorizedException('Account is deactivated');
        }

        const accessToken = this.generateToken(user);

        const { password, ...userWithoutPassword } = user;
        return {
            user: userWithoutPassword as Omit<User, 'password'>,
            accessToken,
        };
    }

    async validateUser(userId: string): Promise<User> {
        return this.usersService.findOne(userId);
    }

    async updateProfile(userId: string, name: string): Promise<Omit<User, 'password'>> {
        const user = await this.usersService.update(userId, { name });
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword as Omit<User, 'password'>;
    }

    async changePassword(
        userId: string,
        currentPassword: string,
        newPassword: string,
    ): Promise<{ message: string }> {
        const user = await this.usersService.findOne(userId);

        const isPasswordValid = await this.usersService.validatePassword(
            user,
            currentPassword,
        );

        if (!isPasswordValid) {
            throw new UnauthorizedException('Current password is incorrect');
        }

        await this.usersService.updatePassword(userId, newPassword);

        return { message: 'Password updated successfully' };
    }

    private generateToken(user: User): string {
        const payload = {
            sub: user.id,
            email: user.email,
            role: user.role,
        };

        return this.jwtService.sign(payload);
    }
}
