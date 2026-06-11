import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AnimalsService } from './animals.service';
import { AnimalTypesService } from './animal-types.service';
import type { AnimalTaxonomy } from './animal-taxonomy.types';
import { CreateAnimalDto, UpdateAnimalDto } from './animals.dto';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';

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

  @Get()
  findAll(@Query('farmId') farmId?: string) {
    return this.animalsService.findAll(farmId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.animalsService.findOne(id);
  }

  @Post()
  @ResponseMessage('Hayvan oluşturuldu')
  create(@Body() dto: CreateAnimalDto) {
    return this.animalsService.create(dto);
  }

  @Put(':id')
  @ResponseMessage('Hayvan güncellendi')
  update(@Param('id') id: string, @Body() dto: UpdateAnimalDto) {
    return this.animalsService.update(id, dto);
  }

  @Delete(':id')
  @ResponseMessage('Hayvan silindi')
  remove(@Param('id') id: string) {
    return this.animalsService.remove(id);
  }
}
