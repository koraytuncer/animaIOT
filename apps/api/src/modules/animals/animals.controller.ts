import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  Request,
  Sse,
  UseGuards,
  type MessageEvent,
} from '@nestjs/common';
import type { Observable } from 'rxjs';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AnimalsService } from './animals.service';
import { AnimalTypesService } from './animal-types.service';
import type { AnimalTaxonomy } from './animal-taxonomy.types';
import { CreateAnimalDto, UpdateAnimalDto } from './animals.dto';
import { AnimalHistoryQueryDto, CheckEarTagQueryDto } from './animal-query.dto';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { RawResponse } from '../../common/decorators/raw-response.decorator';
import { MESSAGES } from '../../common/messages';
import { ParseObjectIdPipe } from '../../common/pipes/parse-object-id.pipe';
import type { AuthenticatedRequest } from '../../common/types/auth.types';

@UseGuards(JwtAuthGuard)
@Controller('animals')
export class AnimalsController {
  constructor(
    private readonly animalsService: AnimalsService,
    private readonly animalTypesService: AnimalTypesService,
  ) {}

  @Get('taxonomy')
  getTaxonomy(): Promise<AnimalTaxonomy> {
    return this.animalTypesService.getTaxonomy();
  }

  @Get('check-ear-tag')
  checkEarTag(@Query() query: CheckEarTagQueryDto) {
    return this.animalsService.checkEarTag(query.earTag, query.excludeId);
  }

  @Get()
  findAll(@Request() req: AuthenticatedRequest, @Query('farmId', ParseObjectIdPipe) farmId?: string) {
    return this.animalsService.findAll(req.user.userId, farmId);
  }

  @Get(':id')
  findOne(@Param('id', ParseObjectIdPipe) id: string, @Request() req: AuthenticatedRequest) {
    return this.animalsService.findOne(id, req.user.userId);
  }

  @Get(':id/detail')
  getDetail(@Param('id', ParseObjectIdPipe) id: string, @Request() req: AuthenticatedRequest) {
    return this.animalsService.getDetail(id, req.user.userId);
  }

  /** Canlı telemetri SSE akışı — zarf yok (RawResponse). Web fetch-event-source ile Bearer header gönderir. */
  @Sse(':id/telemetry/stream')
  @RawResponse()
  streamTelemetry(
    @Param('id', ParseObjectIdPipe) id: string,
    @Request() req: AuthenticatedRequest,
  ): Observable<MessageEvent> {
    return this.animalsService.streamTelemetry(id, req.user.userId);
  }

  @Get(':id/history')
  getHistory(
    @Param('id', ParseObjectIdPipe) id: string,
    @Request() req: AuthenticatedRequest,
    @Query() query: AnimalHistoryQueryDto,
  ) {
    return this.animalsService.getHistory(id, req.user.userId, query.from, query.to);
  }

  @Post()
  @ResponseMessage(MESSAGES.animals.success.created)
  create(@Request() req: AuthenticatedRequest, @Body() dto: CreateAnimalDto) {
    return this.animalsService.create(req.user.userId, dto);
  }

  @Put(':id')
  @ResponseMessage(MESSAGES.animals.success.updated)
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Request() req: AuthenticatedRequest,
    @Body() dto: UpdateAnimalDto,
  ) {
    return this.animalsService.update(id, req.user.userId, dto);
  }

  @Delete(':id')
  @ResponseMessage(MESSAGES.animals.success.deleted)
  remove(@Param('id', ParseObjectIdPipe) id: string, @Request() req: AuthenticatedRequest) {
    return this.animalsService.remove(id, req.user.userId);
  }
}
