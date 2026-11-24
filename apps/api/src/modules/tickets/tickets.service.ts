import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Ticket, TicketDocument } from './ticket.schema';
import { Device, DeviceDocument } from '../devices/device.schema';
import { CreateTicketDto, UpdateTicketDto } from './tickets.dto';
import { MESSAGES } from '../../common/messages';
import {
  resolveListWindow,
  type PaginationQueryDto,
} from '../../common/dto/pagination-query.dto';

@Injectable()
export class TicketsService {
  constructor(
    @InjectModel(Ticket.name) private ticketModel: Model<TicketDocument>,
    @InjectModel(Device.name) private deviceModel: Model<DeviceDocument>,
  ) {}

  /** Partner yeni talep açar. */
  async create(partnerId: string, userId: string, dto: CreateTicketDto) {
    // Talebe bağlanan cihaz bu partnere ait olmalı — aksi halde populate ile
    // başka partnerin cihaz kodu sızabilir.
    if (dto.deviceId) {
      const owned = await this.deviceModel.exists({
        _id: dto.deviceId,
        assignedToPartnerId: new Types.ObjectId(partnerId),
      });
      if (!owned) throw new NotFoundException(MESSAGES.devices.error.notFound);
    }

    return this.ticketModel.create({
      partnerId,
      createdBy: userId,
      subject: dto.subject,
      message: dto.message,
      deviceId: dto.deviceId ?? undefined,
      priority: dto.priority,
    });
  }

  /** Partnerin kendi talepleri. */
  async listForPartner(partnerId: string) {
    return this.ticketModel
      .find({ partnerId })
      .sort({ createdAt: -1 })
      .limit(resolveListWindow().limit)
      .populate('deviceId', 'deviceCode');
  }

  /** Admin: tüm talepler (partner + cihaz adı ile). */
  async listAll(query?: PaginationQueryDto) {
    const { skip, limit } = resolveListWindow(query);
    return this.ticketModel
      .find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('partnerId', 'name email')
      .populate('deviceId', 'deviceCode');
  }

  /** Admin: talep durumu/yanıtı günceller. */
  async update(id: string, dto: UpdateTicketDto) {
    const ticket = await this.ticketModel.findByIdAndUpdate(id, dto, {
      returnDocument: 'after',
    });
    if (!ticket) throw new NotFoundException(MESSAGES.tickets.error.notFound);
    return ticket;
  }
}
