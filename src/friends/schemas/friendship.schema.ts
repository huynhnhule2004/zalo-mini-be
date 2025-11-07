import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type FriendshipDocument = HydratedDocument<Friendship>;

@Schema({ timestamps: true, collection: 'friendships' })
export class Friendship {
  @Prop({ type: Types.ObjectId, required: true, ref: 'User', index: true })
  userId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true, ref: 'User', index: true })
  friendId: Types.ObjectId;

  @Prop({
    required: true,
    enum: ['pending', 'accepted', 'blocked', 'rejected'],
    default: 'pending',
  })
  status: string;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  initiatedBy: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  blockedBy?: Types.ObjectId;
}

export const FriendshipSchema = SchemaFactory.createForClass(Friendship);

// Compound index to prevent duplicate friendships
FriendshipSchema.index({ userId: 1, friendId: 1 }, { unique: true });
