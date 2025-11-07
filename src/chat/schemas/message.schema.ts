import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type MessageDocument = HydratedDocument<Message>;

class Attachment {
  @Prop({ required: true })
  url: string;

  @Prop({ required: true })
  type: string; // 'image', 'file', 'audio', 'video'

  @Prop()
  filename?: string;

  @Prop()
  size?: number;
}

@Schema({ timestamps: true, collection: 'messages' })
export class Message {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  chatId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true, ref: 'User', index: true })
  senderId: Types.ObjectId;

  @Prop({ required: true })
  content: string;

  @Prop({ default: 'text', enum: ['text', 'image', 'file', 'audio'] })
  type: string;

  @Prop({ type: [Object], default: [] })
  attachments: Attachment[];

  @Prop({ default: 'sent', enum: ['sent', 'delivered', 'read'] })
  status: string;

  @Prop({ type: [Types.ObjectId], default: [] })
  readBy: Types.ObjectId[];

  @Prop({ default: false })
  deleted: boolean;
}

export const MessageSchema = SchemaFactory.createForClass(Message);
