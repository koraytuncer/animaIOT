import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CitiesService } from './cities.service';
import type { CityTaxonomy } from './city-taxonomy.types';

@UseGuards(JwtAuthGuard)
@Controller('cities')
export class CitiesController {
  constructor(private readonly citiesService: CitiesService) {}

  @Get()
  getTaxonomy(): Promise<CityTaxonomy> {
    return this.citiesService.getTaxonomy();
  }
}
