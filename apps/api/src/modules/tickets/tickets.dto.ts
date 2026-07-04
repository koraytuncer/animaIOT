import { IsString, IsOptional, IsMongoId, IsIn } from 'class-validator';
import {
  TicketStatus,
  TICKET_STATUS_VALUES,
  TicketPriority,
  TICKET_PRIORITY_VALUES,
} from '@repo/types';
import { MESSAGES } from '../../common/messages';

/** Partner destek talebi açar. */
export class CreateTicketDto {
  @IsString()
  subject: string;

  @IsString()
  message: string;

  @IsOptional()
  @IsMongoId({ message: MESSAGES.common.invalidId })
  deviceId?: string;

  @IsOptional()
  @IsIn(TICKET_PRIORITY_VALUES)
  priority?: TicketPriority;
}

/** Admin talebi günceller (durum + yanıt). */
export class UpdateTicketDto {
  @IsOptional()
  @IsIn(TICKET_STATUS_VALUES)
  status?: TicketStatus;

  @IsOptional()
  @IsString()
  adminResponse?: string;

  @IsOptional()
  @IsIn(TICKET_PRIORITY_VALUES)
  priority?: TicketPriority;
}
