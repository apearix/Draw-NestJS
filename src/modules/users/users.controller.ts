import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { OptionalJwtGuard } from '../../common/guards/optional-jwt.guard';
import { UpdateProfileDto } from './dto/user.dto';
import { UsersService } from './users.service';

@ApiTags('Users')
@Controller('api/users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @ApiBearerAuth()
  @ApiOperation({ summary: 'List authenticated user submissions (all statuses)' })
  @UseGuards(JwtAuthGuard)
  @Get('me/submissions')
  getMySubmissions(@CurrentUser() user: AuthenticatedUser) {
    return this.usersService.getMySubmissions(user.id);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: 'List authenticated user bookmarked/liked SVGs' })
  @UseGuards(JwtAuthGuard)
  @Get('me/likes')
  getMyLikes(
    @CurrentUser() user: AuthenticatedUser,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.usersService.getMyLikes(
      user.id,
      page ? Number(page) : 1,
      limit ? Number(limit) : 24,
    );
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update authenticated user profile' })
  @UseGuards(JwtAuthGuard)
  @Patch('me')
  updateMe(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.usersService.updateProfile(user.id, dto);
  }

  @ApiOperation({ summary: 'Public creator profile and approved illustrations' })
  @UseGuards(OptionalJwtGuard)
  @Get(':username')
  getPublicProfile(
    @Param('username') username: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @CurrentUser() user?: AuthenticatedUser,
  ) {
    return this.usersService.getPublicProfile(
      username,
      page ? Number(page) : 1,
      limit ? Number(limit) : 24,
      user?.id,
    );
  }
}
