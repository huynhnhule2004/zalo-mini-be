import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Chat, ChatDocument } from './schemas/chat.schema';

@Injectable()
export class ChatService {
  constructor(@InjectModel(Chat.name) private readonly chatModel: Model<ChatDocument>) {}

  // Normalize a chat doc to UI-friendly summary
  private toSummary(chat: ChatDocument, viewerId: string) {
    const obj = chat.toObject() as any;
    const other = (obj.participants || []).find(
      (p: any) => p?._id?.toString && p._id.toString() !== viewerId
    ) as any;

    return {
      _id: obj._id,
      name: obj.name || other?.displayName || 'Unknown',
      avatar: obj.avatar || other?.avatarUrl,
      participants: obj.participants,
      lastMessage: obj.lastMessage,
      unreadCount: (obj.unreadCount && obj.unreadCount[viewerId]) || 0,
      updatedAt: (chat as any).updatedAt,
    };
  }

  async createOrGetChat(userId: string, otherUserId: string) {
    let chat = await this.chatModel
      .findOne({
        type: 'private',
        participants: {
          $all: [new Types.ObjectId(userId), new Types.ObjectId(otherUserId)],
        },
      })
      .populate('participants', 'displayName avatarUrl email')
      .populate({
        path: 'lastMessage',
        populate: { path: 'senderId', select: 'displayName avatarUrl email' },
      })
      .exec();

    if (!chat) {
      chat = new this.chatModel({
        type: 'private',
        participants: [new Types.ObjectId(userId), new Types.ObjectId(otherUserId)],
        unreadCount: {},
      });
      await chat.save();
      await chat.populate('participants', 'displayName avatarUrl email');
    }

    return this.toSummary(chat, userId);
  }

  async getUserChats(userId: string) {
    const chats = await this.chatModel
      .find({
        participants: new Types.ObjectId(userId),
      })
      .populate('participants', 'displayName avatarUrl email')
      .populate({
        path: 'lastMessage',
        populate: { path: 'senderId', select: 'displayName avatarUrl email' },
      })
      .sort({ updatedAt: -1 })
      .exec();

    return chats.map((c) => this.toSummary(c, userId));
  }

  async updateLastMessage(chatId: string, messageId: string) {
    await this.chatModel.findByIdAndUpdate(chatId, {
      lastMessage: new Types.ObjectId(messageId),
      updatedAt: new Date(),
    });
  }

  async incrementUnreadCount(chatId: string, userId: string) {
    await this.chatModel.findByIdAndUpdate(chatId, {
      $inc: { [`unreadCount.${userId}`]: 1 },
    });
  }

  async resetUnreadCount(chatId: string, userId: string) {
    await this.chatModel.findByIdAndUpdate(chatId, {
      $set: { [`unreadCount.${userId}`]: 0 },
    });
  }

  async getChatForUser(chatId: string, userId: string) {
    const chat = await this.chatModel
      .findOne({
        _id: new Types.ObjectId(chatId),
        participants: new Types.ObjectId(userId),
      })
      .populate('participants', 'displayName avatarUrl email')
      .populate({
        path: 'lastMessage',
        populate: { path: 'senderId', select: 'displayName avatarUrl email' },
      })
      .exec();

    if (!chat) return null;
    return this.toSummary(chat, userId);
  }

  async incrementUnreadForOthers(chatId: string, senderId: string) {
    const chat = await this.chatModel.findById(chatId).select('participants').lean();
    if (!chat) return;

    const inc: Record<string, number> = {};
    (chat.participants as any[]).forEach((p: any) => {
      const pid = p.toString();
      if (pid !== senderId) {
        inc[`unreadCount.${pid}`] = 1;
      }
    });

    if (Object.keys(inc).length > 0) {
      await this.chatModel.updateOne({ _id: new Types.ObjectId(chatId) }, { $inc: inc });
    }
  }
}
