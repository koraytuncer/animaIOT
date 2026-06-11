import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { TelemetryService } from './telemetry.service';

@UseGuards(JwtAuthGuard)
@Controller('telemetry')
export class TelemetryController {
  constructor(private readonly telemetryService: TelemetryService) {}

  @Get('latest/:animalId')
  getLatest(@Param('animalId') animalId: string) {
    return this.telemetryService.getLatest(animalId);
  }

  @Get('history/:animalId')
  getHistory(
    @Param('animalId') animalId: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.telemetryService.getHistory(animalId, from, to);
  }
}
