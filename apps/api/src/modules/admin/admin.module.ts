import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module';
import { TicketsModule } from '../tickets/tickets.module';
import { Firma, FirmaSchema } from '../firms/firma.schema';
import { Device, DeviceSchema } from '../devices/device.schema';
import { Animal, AnimalSchema } from '../animals/animal.schema';
import { Assignment, AssignmentSchema } from '../assignments/assignment.schema';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { RolesGuard } from '../../common/guards/roles.guard';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Firma.name, schema: FirmaSchema },
      { name: Device.name, schema: DeviceSchema },
      { name: Animal.name, schema: AnimalSchema },
      { name: Assignment.name, schema: AssignmentSchema },
    ]),
    AuthModule,
    TicketsModule, // TicketsService (admin ticket yönetimi)
  ],
  controllers: [AdminController],
  providers: [AdminService, RolesGuard],
})
export class AdminModule {}
