import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module';
import { Ticket, TicketSchema } from './ticket.schema';
import { Device, DeviceSchema } from '../devices/device.schema';
import { TicketsService } from './tickets.service';
import { TicketsController } from './tickets.controller';
import { AdminTicketsController } from './controllers/admin-tickets.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Ticket.name, schema: TicketSchema },
      // Yalnizca sema: talepteki cihazin partnere ait oldugu dogrulanir
      { name: Device.name, schema: DeviceSchema },
    ]),
    AuthModule,
  ],
  controllers: [TicketsController, AdminTicketsController],
  providers: [TicketsService],
  exports: [TicketsService],
})
export class TicketsModule {}
