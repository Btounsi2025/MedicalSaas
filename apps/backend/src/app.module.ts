import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
// Import feature modules as they are created
// import { AuthModule } from './modules/auth/auth.module';
// import { UsersModule } from './modules/users/users.module';
// import { PatientsModule } from './modules/patients/patients.module';
// import { AppointmentsModule } from './modules/appointments/appointments.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    PrismaModule,
    // AuthModule,
    // UsersModule,
    // PatientsModule,
    // AppointmentsModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
