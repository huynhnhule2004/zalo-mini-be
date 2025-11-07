import {
  Controller,
  Post,
  Get,
  Query,
  UseGuards,
  Request,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Res,
  Param,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { MediaService } from './media.service';
import * as path from 'path';
import * as fs from 'fs';

@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post('upload')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Request() req: any,
  ) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    const result = await this.mediaService.uploadFile(file, req.user.sub);
    return { success: true, data: result };
  }

  @Get('signed-url')
  @UseGuards(JwtAuthGuard)
  async getSignedUrl(
    @Query('filename') filename: string,
    @Query('expiresIn') expiresIn?: number,
  ) {
    if (!filename) {
      throw new BadRequestException('Filename is required');
    }

    const expires = expiresIn ? parseInt(expiresIn.toString(), 10) : 3600;
    const result = await this.mediaService.generateSignedUrl(filename, expires);
    return { success: true, data: result };
  }

  @Get(':category/:filename')
  async serveFile(
    @Param('category') category: string,
    @Param('filename') filename: string,
    @Res() res: Response,
  ) {
    const filePath = path.join(
      this.mediaService['uploadDir'],
      category,
      filename,
    );

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'File not found' });
    }

    res.sendFile(path.resolve(filePath));
  }
}
