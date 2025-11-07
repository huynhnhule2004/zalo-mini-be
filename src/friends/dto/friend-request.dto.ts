import { IsString } from 'class-validator';

export class SendFriendRequestDto {
  @IsString()
  toUserId: string;
}

export class AcceptFriendRequestDto {
  @IsString()
  requestId: string;
}

export class BlockUserDto {
  @IsString()
  userId: string;
}
