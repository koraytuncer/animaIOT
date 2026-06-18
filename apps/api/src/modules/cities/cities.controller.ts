import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CitiesService } from './cities.service';
import type { CityTaxonomy } from './city-taxonomy.types';
import { COUNTRY_CODES } from '../../common/countries';

@UseGuards(JwtAuthGuard)
@Controller('cities')
export class CitiesController {
  constructor(private readonly citiesService: CitiesService) {}

  @Get()
  getTaxonomy(
    @Query('country') country?: string,
  ): Promise<CityTaxonomy> {
    const code =
      country && COUNTRY_CODES.includes(country) ? country : undefined;
    return this.citiesService.getTaxonomy(code);
  }
}
