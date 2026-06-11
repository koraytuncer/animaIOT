import { Controller, Get, Param, Query, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { TelemetryService } from './telemetry.service';
import { ParseObjectIdPipe } from '../../common/pipes/parse-object-id.pipe';

@UseGuards(JwtAuthGuard)
@Controller('telemetry')
export class TelemetryController {
  constructor(private readonly telemetryService: TelemetryService) {}

  @Get('latest/:animalId')
  getLatest(
    @Param('animalId', ParseObjectIdPipe) animalId: string,
    @Request() req,
  ) {
    return this.telemetryService.getLatest(animalId, req.user.userId);
  }

  @Get('history/:animalId')
  getHistory(
    @Param('animalId', ParseObjectIdPipe) animalId: string,
    @Request() req,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.telemetryService.getHistory(animalId, req.user.userId, from, to);
  }
}
