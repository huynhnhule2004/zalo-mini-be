import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type ChatDocument = HydratedDocument<Chat>;

@Schema({ timestamps: true, collection: 'chats' })
export class Chat {
  @Prop({ type: [Types.ObjectId], required: true, ref: 'User' })
  participants: Types.ObjectId[];

  @Prop({ type: Types.ObjectId, ref: 'Message' })
  lastMessage?: Types.ObjectId;

  @Prop({ type: Map, of: Number, default: {} })
  unreadCount: Map<string, number>;

  @Prop({ default: 'private', enum: ['private', 'group'] })
  type: string;

  @Prop()
  name?: string;

  @Prop()
  avatar?: string;
}

export const ChatSchema = SchemaFactory.createForClass(Chat);

// Index for finding chats by participant
ChatSchema.index({ participants: 1 });
