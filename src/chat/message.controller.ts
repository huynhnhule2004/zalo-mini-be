import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { MessageService } from './message.service';
import { CreateMessageDto } from './dto/create-message.dto';

@Controller('messages')
@UseGuards(JwtAuthGuard)
export class MessageController {
  constructor(private readonly messageService: MessageService) {}

  @Post()
  async sendMessage(@Request() req: any, @Body() dto: CreateMessageDto) {
    const message = await this.messageService.createMessage({
      chatId: dto.chatId,
      senderId: req.user.sub,
      content: dto.content,
      type: dto.type,
      attachments: dto.attachments,
    });

    return { message };
  }

  @Get(':chatId')
  async getMessages(
    @Param('chatId') chatId: string,
    @Query('page', ParseIntPipe) page = 1,
    @Query('limit', ParseIntPipe) limit = 50,
  ) {
    return this.messageService.getMessages(chatId, { page, limit });
  }

  @Post(':messageId/read')
  async markAsRead(@Param('messageId') messageId: string, @Request() req: any) {
    const message = await this.messageService.markAsRead(messageId, req.user.sub);
    return { message };
  }
}
