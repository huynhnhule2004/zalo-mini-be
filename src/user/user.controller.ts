import { Controller, Patch, Get, Query, Param, Body, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UserService } from './user.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { ParseIntPipe } from '@nestjs/common';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Patch(':id')
  async updateProfile(
    @Param('id') id: string,
    @Body() dto: UpdateUserDto,
    @Request() req: any,
  ) {
    // Only allow users to update their own profile
    if (id !== req.user.sub) {
      throw new Error('Unauthorized');
    }

    const user = await this.userService.updateProfile(id, dto);
    return { user };
  }

  @Get('search')
  async searchUsers(@Query('q') query: string) {
    // Simple search implementation - you can enhance this
    const users = await this.userService.search(query);
    return { users };
  }

  @Get('all')
  async getAllUsers(
    @Request() req: any,
    @Query('page', new ParseIntPipe({ optional: true })) page = 1,
    @Query('limit', new ParseIntPipe({ optional: true })) limit = 20,
  ) {
    const result = await this.userService.listAll({
      page,
      limit,
      excludeUserId: req.user.sub,
    });
    return result;
  }
}
