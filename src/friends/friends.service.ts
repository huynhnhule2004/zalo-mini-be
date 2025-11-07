import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Friendship, FriendshipDocument } from './schemas/friendship.schema';

@Injectable()
export class FriendsService {
  constructor(
    @InjectModel(Friendship.name) private readonly friendshipModel: Model<FriendshipDocument>,
  ) {}

  async sendRequest(fromId: string, toId: string) {
    if (fromId === toId) {
      throw new BadRequestException('Cannot send friend request to yourself');
    }

    // Check if relationship already exists
    const existing = await this.friendshipModel.findOne({
      $or: [
        { userId: new Types.ObjectId(fromId), friendId: new Types.ObjectId(toId) },
        { userId: new Types.ObjectId(toId), friendId: new Types.ObjectId(fromId) },
      ],
    });

    if (existing) {
      if (existing.status === 'blocked') {
        throw new BadRequestException('Cannot send request to blocked user');
      }
      if (existing.status === 'accepted') {
        throw new BadRequestException('Already friends');
      }
      if (existing.status === 'pending') {
        throw new BadRequestException('Friend request already sent');
      }
    }

    const friendship = new this.friendshipModel({
      userId: new Types.ObjectId(fromId),
      friendId: new Types.ObjectId(toId),
      status: 'pending',
      initiatedBy: new Types.ObjectId(fromId),
    });

    return friendship.save();
  }

  async acceptRequest(requestId: string, userId: string) {
    const friendship = await this.friendshipModel.findById(requestId);

    if (!friendship) {
      throw new NotFoundException('Friend request not found');
    }

    if (friendship.friendId.toString() !== userId) {
      throw new BadRequestException('Not authorized to accept this request');
    }

    if (friendship.status !== 'pending') {
      throw new BadRequestException('Request is not pending');
    }

    friendship.status = 'accepted';
    return friendship.save();
  }

  async rejectRequest(requestId: string, userId: string) {
    const friendship = await this.friendshipModel.findById(requestId);

    if (!friendship) {
      throw new NotFoundException('Friend request not found');
    }

    if (friendship.friendId.toString() !== userId) {
      throw new BadRequestException('Not authorized to reject this request');
    }

    friendship.status = 'rejected';
    return friendship.save();
  }

  async blockUser(userId: string, targetId: string) {
    // Remove or update existing friendship
    let friendship = await this.friendshipModel.findOne({
      $or: [
        { userId: new Types.ObjectId(userId), friendId: new Types.ObjectId(targetId) },
        { userId: new Types.ObjectId(targetId), friendId: new Types.ObjectId(userId) },
      ],
    });

    if (friendship) {
      friendship.status = 'blocked';
      friendship.blockedBy = new Types.ObjectId(userId);
      return friendship.save();
    }

    // Create new blocked relationship
    friendship = new this.friendshipModel({
      userId: new Types.ObjectId(userId),
      friendId: new Types.ObjectId(targetId),
      status: 'blocked',
      blockedBy: new Types.ObjectId(userId),
      initiatedBy: new Types.ObjectId(userId),
    });

    return friendship.save();
  }

  async unblockUser(userId: string, targetId: string) {
    const friendship = await this.friendshipModel.findOne({
      userId: new Types.ObjectId(userId),
      friendId: new Types.ObjectId(targetId),
      status: 'blocked',
    });

    if (!friendship) {
      throw new NotFoundException('Block relationship not found');
    }

    await friendship.deleteOne();
    return { message: 'User unblocked successfully' };
  }

  async getFriendsList(userId: string) {
    const friendships = await this.friendshipModel
      .find({
        $or: [
          { userId: new Types.ObjectId(userId), status: 'accepted' },
          { friendId: new Types.ObjectId(userId), status: 'accepted' },
        ],
      })
      .populate('userId', 'displayName avatarUrl email')
      .populate('friendId', 'displayName avatarUrl email')
      .exec();

    return friendships.map((f) => {
      const friend = f.userId.toString() === userId ? f.friendId : f.userId;
      return { ...f.toObject(), friend };
    });
  }

  async getPendingRequests(userId: string) {
    return this.friendshipModel
      .find({
        friendId: new Types.ObjectId(userId),
        status: 'pending',
      })
      .populate('userId', 'displayName avatarUrl email')
      .exec();
  }

  async getSentRequests(userId: string) {
    return this.friendshipModel
      .find({
        userId: new Types.ObjectId(userId),
        status: 'pending',
      })
      .populate('friendId', 'displayName avatarUrl email')
      .exec();
  }

  async getBlockedUsers(userId: string) {
    return this.friendshipModel
      .find({
        userId: new Types.ObjectId(userId),
        status: 'blocked',
      })
      .populate('friendId', 'displayName avatarUrl email')
      .exec();
  }
}
