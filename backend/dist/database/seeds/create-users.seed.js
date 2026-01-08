"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("../../app.module");
const users_service_1 = require("../../users/users.service");
const user_entity_1 = require("../../entities/user.entity");
async function bootstrap() {
    const app = await core_1.NestFactory.createApplicationContext(app_module_1.AppModule);
    const usersService = app.get(users_service_1.UsersService);
    console.log('🌱 Seeding database...');
    try {
        const adminEmail = 'admin@dms.com';
        const existingAdmin = await usersService.findByEmail(adminEmail);
        if (!existingAdmin) {
            const admin = await usersService.create({
                email: adminEmail,
                password: 'password123',
                name: 'Admin User',
            });
            await usersService.update(admin.id, { role: user_entity_1.UserRole.ADMIN });
            console.log('✅ Created Admin: admin@dms.com / password123');
        }
        else {
            console.log('ℹ️ Admin already exists');
        }
        const userEmail = 'user@dms.com';
        const existingUser = await usersService.findByEmail(userEmail);
        if (!existingUser) {
            await usersService.create({
                email: userEmail,
                password: 'password123',
                name: 'Regular User',
            });
            console.log('✅ Created User: user@dms.com / password123');
        }
        else {
            console.log('ℹ️ User already exists');
        }
    }
    catch (error) {
        console.error('❌ Seeding failed:', error);
    }
    finally {
        await app.close();
    }
}
bootstrap();
//# sourceMappingURL=create-users.seed.js.map