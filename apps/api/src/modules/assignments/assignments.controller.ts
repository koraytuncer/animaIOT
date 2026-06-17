import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AssignmentsService } from './assignments.service';
import { CreateAssignmentDto } from './assignments.dto';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { MESSAGES } from '../../common/messages';
import { ParseObjectIdPipe } from '../../common/pipes/parse-object-id.pipe';
import type { AuthenticatedRequest } from '../../common/types/auth.types';

@UseGuards(JwtAuthGuard)
@Controller('assignments')
export class AssignmentsController {
  constructor(private readonly assignmentsService: AssignmentsService) {}

  @Get()
  findByAnimal(
    @Request() req: AuthenticatedRequest,
    @Query('animalId', ParseObjectIdPipe) animalId: string,
  ) {
    return this.assignmentsService.findByAnimal(animalId, req.user.userId);
  }

  // ':id' route'undan önce gelmeli
  @Get('active')
  findActive(@Request() req: AuthenticatedRequest) {
    return this.assignmentsService.findActiveForUser(req.user.userId);
  }

  @Get(':id')
  findOne(@Param('id', ParseObjectIdPipe) id: string, @Request() req: AuthenticatedRequest) {
    return this.assignmentsService.findOne(id, req.user.userId);
  }

  @Post()
  @ResponseMessage(MESSAGES.assignments.success.created)
  create(@Request() req: AuthenticatedRequest, @Body() dto: CreateAssignmentDto) {
    return this.assignmentsService.create(req.user.userId, dto);
  }

  @Put(':id/end')
  @ResponseMessage(MESSAGES.assignments.success.ended)
  endAssignment(@Param('id', ParseObjectIdPipe) id: string, @Request() req: AuthenticatedRequest) {
    return this.assignmentsService.endAssignment(id, req.user.userId);
  }
}
