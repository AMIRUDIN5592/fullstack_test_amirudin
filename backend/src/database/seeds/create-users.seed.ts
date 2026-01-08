import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../app.module';
import { UsersService } from '../../users/users.service';
import { UserRole } from '../../entities/user.entity';

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);
    const usersService = app.get(UsersService);

    console.log('🌱 Seeding database...');

    try {
        // Create Admin
        const adminEmail = 'admin@dms.com';
        const existingAdmin = await usersService.findByEmail(adminEmail);
        if (!existingAdmin) {
            const admin = await usersService.create({
                email: adminEmail,
                password: 'password123',
                name: 'Admin User',
            });
            // Update role manually since create dto defaults to USER
            await usersService.update(admin.id, { role: UserRole.ADMIN } as any);
            console.log('✅ Created Admin: admin@dms.com / password123');
        } else {
            console.log('ℹ️ Admin already exists');
        }

        // Create Regular User
        const userEmail = 'user@dms.com';
        const existingUser = await usersService.findByEmail(userEmail);
        if (!existingUser) {
            await usersService.create({
                email: userEmail,
                password: 'password123',
                name: 'Regular User',
            });
            console.log('✅ Created User: user@dms.com / password123');
        } else {
            console.log('ℹ️ User already exists');
        }

    } catch (error) {
        console.error('❌ Seeding failed:', error);
    } finally {
        await app.close();
    }
}

bootstrap();
