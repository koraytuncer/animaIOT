import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Ticket, TicketDocument } from './ticket.schema';
import { CreateTicketDto, UpdateTicketDto } from './tickets.dto';
import { MESSAGES } from '../../common/messages';

@Injectable()
export class TicketsService {
  constructor(
    @InjectModel(Ticket.name) private ticketModel: Model<TicketDocument>,
  ) {}

  /** Partner yeni talep açar. */
  async create(partnerId: string, userId: string, dto: CreateTicketDto) {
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
      .populate('deviceId', 'deviceCode');
  }

  /** Admin: tüm talepler (partner + cihaz adı ile). */
  async listAll() {
    return this.ticketModel
      .find()
      .sort({ createdAt: -1 })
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
