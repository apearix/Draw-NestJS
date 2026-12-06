import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { UserRole } from '../../entities';
import { AdminService } from './admin.service';
import {
  AdminQueueQueryDto,
  UpdateIllustrationStatusDto,
} from './dto/admin.dto';

@ApiTags('Admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.MODERATOR)
@Controller('api/admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @ApiOperation({ summary: 'Get moderation review queue and status counts' })
  @Get('illustrations')
  getQueue(@Query() query: AdminQueueQueryDto) {
    return this.adminService.getModerationQueue(query);
  }

  @ApiOperation({ summary: 'Approve or reject an illustration submission' })
  @Patch('illustrations/:id/status')
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateIllustrationStatusDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.adminService.updateStatus(id, dto, user.id);
  }
}
