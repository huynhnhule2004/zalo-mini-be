import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Message, MessageDocument } from './schemas/message.schema';

@Injectable()
export class MessageService {
  constructor(
    @InjectModel(Message.name) private readonly messageModel: Model<MessageDocument>,
  ) {}

  async persistMessage(data: {
    chatId: string;
    senderId: string;
    content: string;
    type?: string;
  }) {
    const message = new this.messageModel({
      chatId: new Types.ObjectId(data.chatId),
      senderId: new Types.ObjectId(data.senderId),
      content: data.content,
      type: data.type || 'text',
      readBy: [new Types.ObjectId(data.senderId)],
    });

    return message.save();
  }

  async createMessage(data: {
    chatId: string;
    senderId: string;
    content: string;
    type?: string;
    attachments?: Array<{ url: string; type: string; filename?: string; size?: number }>;
  }) {
    const message = new this.messageModel({
      chatId: new Types.ObjectId(data.chatId),
      senderId: new Types.ObjectId(data.senderId),
      content: data.content,
      type: data.type || 'text',
      attachments: data.attachments || [],
      status: 'sent',
      readBy: [new Types.ObjectId(data.senderId)],
    });

    return (await message.save()).populate('senderId', 'displayName avatarUrl email');
  }

  async getMessages(
    chatId: string,
    options: { limit?: number; skip?: number; page?: number } = {},
  ) {
    const limit = options.limit || 50;
    const page = options.page || 1;
    const skip = options.skip !== undefined ? options.skip : (page - 1) * limit;

    const [messages, total] = await Promise.all([
      this.messageModel
        .find({ chatId: new Types.ObjectId(chatId), deleted: false })
        .sort({ createdAt: -1 })
        .limit(limit)
        .skip(skip)
        .populate('senderId', 'displayName avatarUrl email')
        .exec(),
      this.messageModel.countDocuments({ chatId: new Types.ObjectId(chatId), deleted: false }),
    ]);

    return {
      data: messages,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async markAsRead(messageId: string, userId: string) {
    const message = await this.messageModel.findByIdAndUpdate(
      messageId,
      {
        $addToSet: { readBy: new Types.ObjectId(userId) },
        status: 'read',
      },
      { new: true },
    );
    return message;
  }

  async getChatMessages(chatId: string, limit = 50, skip = 0) {
    return this.messageModel
      .find({ chatId: new Types.ObjectId(chatId), deleted: false })
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .populate('senderId', 'displayName avatarUrl email')
      .exec();
  }

  async deleteMessage(messageId: string, userId: string) {
    return this.messageModel.findOneAndUpdate(
      { _id: messageId, senderId: new Types.ObjectId(userId) },
      { deleted: true },
      { new: true },
    );
  }
}
