import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Animal, AnimalSchema } from './animal.schema';
import { AnimalType, AnimalTypeSchema } from './animal-type.schema';
import { AnimalsService } from './animals.service';
import { AnimalTypesService } from './animal-types.service';
import { AnimalsController } from './animals.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Animal.name, schema: AnimalSchema },
      { name: AnimalType.name, schema: AnimalTypeSchema },
    ]),
  ],
  controllers: [AnimalsController],
  providers: [AnimalsService, AnimalTypesService],
  exports: [AnimalTypesService],
})
export class AnimalsModule {}
