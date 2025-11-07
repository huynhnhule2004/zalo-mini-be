import { Controller, Get, Post, Body, Param, UseGuards, Request, NotFoundException } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ChatService } from './chat.service';

@Controller('chats')
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get()
  async getUserChats(@Request() req: any) {
    const chats = await this.chatService.getUserChats(req.user.sub);
    return { chats };
  }

  @Post('create')
  async createChat(@Request() req: any, @Body() body: { userId: string }) {
    const chat = await this.chatService.createOrGetChat(req.user.sub, body.userId);
    return { chat };
  }

  @Post(':chatId/read')
  async markChatAsRead(@Param('chatId') chatId: string, @Request() req: any) {
    await this.chatService.resetUnreadCount(chatId, req.user.sub);
    return { success: true };
  }

  @Get(':chatId')
  async getChatById(@Param('chatId') chatId: string, @Request() req: any) {
    const chat = await this.chatService.getChatForUser(chatId, req.user.sub);
    if (!chat) throw new NotFoundException('Chat not found');
    return { chat };
  }
}
