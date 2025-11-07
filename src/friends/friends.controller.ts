import { Controller, Post, Get, Body, UseGuards, Request, Param } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { FriendsService } from './friends.service';
import { FriendsGateway } from './friends.gateway';
import { SendFriendRequestDto, AcceptFriendRequestDto, BlockUserDto } from './dto/friend-request.dto';

@Controller('friends')
@UseGuards(JwtAuthGuard)
export class FriendsController {
  constructor(
    private readonly friendsService: FriendsService,
    private readonly friendsGateway: FriendsGateway,
  ) {}

  @Post('request')
  async sendRequest(@Request() req: any, @Body() dto: SendFriendRequestDto) {
    const friendship = await this.friendsService.sendRequest(req.user.sub, dto.toUserId);

    // Emit socket event to recipient
    this.friendsGateway.notifyFriendRequest(dto.toUserId, {
      requestId: friendship._id.toString(),
      from: req.user,
    });

    return { friendship };
  }

  @Post('accept')
  async acceptRequest(@Request() req: any, @Body() dto: AcceptFriendRequestDto) {
    const friendship = await this.friendsService.acceptRequest(dto.requestId, req.user.sub);

    // Emit socket event to both users
    this.friendsGateway.notifyFriendAccepted(friendship.userId.toString(), {
      friendId: friendship.friendId.toString(),
    });
    this.friendsGateway.notifyFriendAccepted(friendship.friendId.toString(), {
      friendId: friendship.userId.toString(),
    });

    return { friendship };
  }

  @Post('reject')
  async rejectRequest(@Request() req: any, @Body() dto: AcceptFriendRequestDto) {
    const friendship = await this.friendsService.rejectRequest(dto.requestId, req.user.sub);
    return { friendship };
  }

  @Post('block')
  async blockUser(@Request() req: any, @Body() dto: BlockUserDto) {
    const friendship = await this.friendsService.blockUser(req.user.sub, dto.userId);

    // Emit socket event
    this.friendsGateway.notifyBlocked(dto.userId, { blockedBy: req.user.sub });

    return { friendship };
  }

  @Post('unblock/:userId')
  async unblockUser(@Request() req: any, @Param('userId') userId: string) {
    const result = await this.friendsService.unblockUser(req.user.sub, userId);
    return result;
  }

  @Get('list')
  async getFriendsList(@Request() req: any) {
    const friends = await this.friendsService.getFriendsList(req.user.sub);
    return { friends };
  }

  @Get('requests/pending')
  async getPendingRequests(@Request() req: any) {
    const requests = await this.friendsService.getPendingRequests(req.user.sub);
    return { requests };
  }

  @Get('requests/sent')
  async getSentRequests(@Request() req: any) {
    const requests = await this.friendsService.getSentRequests(req.user.sub);
    return { requests };
  }

  @Get('blocked')
  async getBlockedUsers(@Request() req: any) {
    const blocked = await this.friendsService.getBlockedUsers(req.user.sub);
    return { blocked };
  }
}
