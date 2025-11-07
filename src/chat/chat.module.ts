import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt';
import { ChatGateway } from './chat.gateway';
import { MessageService } from './message.service';
import { Message, MessageSchema } from './schemas/message.schema';
import { MessageController } from './message.controller';
import { Chat, ChatSchema } from './schemas/chat.schema';
import { ChatService } from './chat.service';
import { ChatController } from './chat.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Message.name, schema: MessageSchema },
      { name: Chat.name, schema: ChatSchema },
    ]),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'dev_secret',
    }),
  ],
  providers: [ChatGateway, MessageService, ChatService],
  controllers: [MessageController, ChatController],
  exports: [MessageService, ChatService],
})
export class ChatModule {}
