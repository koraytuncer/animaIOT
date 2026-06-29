import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { AccountType } from '@repo/types';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { ResponseMessage } from '../../../common/decorators/response-message.decorator';
import { MESSAGES } from '../../../common/messages';
import { GatewaysService } from '../services/gateways.service';
import { CreateGatewayDto, UpdateGatewayDto } from '../dto/gateways.dto';

@Controller('admin/gateways')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(AccountType.Admin)
export class AdminGatewaysController {
  constructor(private readonly gatewaysService: GatewaysService) {}

  @Get()
  listGateways() {
    return this.gatewaysService.list();
  }

  @Get(':id')
  getGateway(@Param('id') id: string) {
    return this.gatewaysService.get(id);
  }

  @Post()
  @ResponseMessage(MESSAGES.admin.gateways.success.created)
  createGateway(@Body() dto: CreateGatewayDto) {
    return this.gatewaysService.create(dto);
  }

  @Put(':id')
  @ResponseMessage(MESSAGES.admin.gateways.success.updated)
  updateGateway(@Param('id') id: string, @Body() dto: UpdateGatewayDto) {
    return this.gatewaysService.update(id, dto);
  }

  @Delete(':id')
  @ResponseMessage(MESSAGES.admin.gateways.success.deleted)
  removeGateway(@Param('id') id: string) {
    return this.gatewaysService.remove(id);
  }
}
