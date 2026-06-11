import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { FarmsService } from './farms.service';
import { CreateFarmDto, UpdateFarmDto } from './farms.dto';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { MESSAGES } from '../../common/messages';
import { ParseObjectIdPipe } from '../../common/pipes/parse-object-id.pipe';

@UseGuards(JwtAuthGuard)
@Controller('farms')
export class FarmsController {
  constructor(private readonly farmsService: FarmsService) {}

  @Get()
  findAll(@Request() req) {
    return this.farmsService.findAll(req.user.userId);
  }

  @Get(':id')
  findOne(@Param('id', ParseObjectIdPipe) id: string, @Request() req) {
    return this.farmsService.findOne(id, req.user.userId);
  }

  @Post()
  @ResponseMessage(MESSAGES.farms.success.created)
  create(@Request() req, @Body() dto: CreateFarmDto) {
    return this.farmsService.create(req.user.userId, dto);
  }

  @Put(':id')
  @ResponseMessage(MESSAGES.farms.success.updated)
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Request() req,
    @Body() dto: UpdateFarmDto,
  ) {
    return this.farmsService.update(id, req.user.userId, dto);
  }

  @Delete(':id')
  @ResponseMessage(MESSAGES.farms.success.deleted)
  remove(@Param('id', ParseObjectIdPipe) id: string, @Request() req) {
    return this.farmsService.remove(id, req.user.userId);
  }
}
