import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import { MessageService } from './message.service';

@WebSocketGateway({
  cors: {
    origin: '*',
    credentials: true,
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(
    private readonly jwtService: JwtService,
    private readonly messageService: MessageService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth.token || client.handshake.query.token;
      if (!token) {
        throw new UnauthorizedException('No token provided');
      }

      const payload = await this.jwtService.verifyAsync(token as string);
      (client as any).userId = payload.sub;
      (client as any).email = payload.email;

      // Join user's personal room
      client.join(`user:${payload.sub}`);

      console.log(`Client connected: ${client.id}, userId: ${payload.sub}`);
    } catch (error) {
      console.error('Authentication failed:', error);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join_chat')
  async handleJoinChat(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { chatId: string },
  ) {
    const userId = (client as any).userId;
    if (!userId) return;

    client.join(`chat:${data.chatId}`);
    console.log(`User ${userId} joined chat ${data.chatId}`);
  }

  @SubscribeMessage('leave_chat')
  async handleLeaveChat(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { chatId: string },
  ) {
    client.leave(`chat:${data.chatId}`);
    console.log(`User left chat ${data.chatId}`);
  }

  @SubscribeMessage('send_message')
  async handleSendMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { chatId: string; content: string; type?: string; attachments?: any[]; clientTempId?: string },
  ) {
    const userId = (client as any).userId;
    if (!userId) return;

    try {
      const message = await this.messageService.createMessage({
        chatId: data.chatId,
        senderId: userId,
        content: data.content,
        type: data.type || 'text',
        attachments: data.attachments,
      });

      // Echo back clientTempId so client can replace optimistic UI item
      const payload = {
        ...(message.toObject ? message.toObject() : (message as any)),
        clientTempId: data.clientTempId,
      };

      this.server.to(`chat:${data.chatId}`).emit('new_message', payload);
    } catch (error) {
      client.emit('error', { message: 'Failed to send message' });
    }
  }

  @SubscribeMessage('typing')
  async handleTyping(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { chatId: string; isTyping: boolean },
  ) {
    const userId = (client as any).userId;
    if (!userId) return;

    client.to(`chat:${data.chatId}`).emit('user_typing', {
      userId,
      chatId: data.chatId,
      isTyping: data.isTyping,
    });
  }

  @SubscribeMessage('read_receipt')
  async handleReadReceipt(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { chatId: string; messageId: string },
  ) {
    const userId = (client as any).userId;
    if (!userId) return;

    try {
      await this.messageService.markAsRead(data.messageId, userId);

      this.server.to(`chat:${data.chatId}`).emit('message_read', {
        messageId: data.messageId,
        userId,
        chatId: data.chatId,
      });
    } catch (error) {
      client.emit('error', { message: 'Failed to mark as read' });
    }
  }
}
