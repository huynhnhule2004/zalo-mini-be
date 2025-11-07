import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import { promisify } from 'util';

const mkdir = promisify(fs.mkdir);
const writeFile = promisify(fs.writeFile);

@Injectable()
export class MediaService {
  private readonly uploadDir: string;
  private readonly maxFileSize: number;
  private readonly allowedMimeTypes: string[];

  constructor(private readonly configService: ConfigService) {
    this.uploadDir = this.configService.get('UPLOAD_DIR', './uploads');
    this.maxFileSize = this.configService.get('MAX_FILE_SIZE', 10 * 1024 * 1024); // 10MB
    this.allowedMimeTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'video/mp4',
      'video/webm',
      'audio/mpeg',
      'audio/wav',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
  }

  async ensureUploadDir() {
    try {
      await mkdir(this.uploadDir, { recursive: true });
    } catch (error) {
      // Directory already exists
    }
  }

  validateFile(file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    if (file.size > this.maxFileSize) {
      throw new BadRequestException(
        `File size exceeds limit of ${this.maxFileSize / (1024 * 1024)}MB`,
      );
    }

    if (!this.allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(`File type ${file.mimetype} is not allowed`);
    }
  }

  getFileCategory(mimetype: string): string {
    if (mimetype.startsWith('image/')) return 'image';
    if (mimetype.startsWith('video/')) return 'video';
    if (mimetype.startsWith('audio/')) return 'audio';
    return 'file';
  }

  generateFileName(originalName: string): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(7);
    const ext = path.extname(originalName);
    return `${timestamp}-${random}${ext}`;
  }

  async uploadFile(file: Express.Multer.File, userId: string) {
    this.validateFile(file);
    await this.ensureUploadDir();

    const category = this.getFileCategory(file.mimetype);
    const categoryDir = path.join(this.uploadDir, category);
    await mkdir(categoryDir, { recursive: true });

    const fileName = this.generateFileName(file.originalname);
    const filePath = path.join(categoryDir, fileName);

    await writeFile(filePath, file.buffer);

    const baseUrl = this.configService.get('BASE_URL', 'http://localhost:3000');
    const url = `${baseUrl}/media/${category}/${fileName}`;

    return {
      url,
      filename: fileName,
      originalName: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
      category,
      uploadedBy: userId,
    };
  }

  async generateSignedUrl(filename: string, expiresIn = 3600) {
    // For local storage, return direct URL
    const baseUrl = this.configService.get('BASE_URL', 'http://localhost:3000');
    
    // In production with S3, implement actual signed URL generation
    // Example: const url = await s3.getSignedUrlPromise('getObject', { Bucket, Key, Expires });
    
    return {
      url: `${baseUrl}/media/${filename}`,
      expiresAt: new Date(Date.now() + expiresIn * 1000).toISOString(),
    };
  }

  // Optional: Generate thumbnail for images
  async generateThumbnail(filePath: string, category: string) {
    if (category !== 'image') return null;

    // Implement thumbnail generation using sharp or similar library
    // const thumbnail = await sharp(filePath).resize(200, 200).toBuffer();
    // const thumbnailPath = filePath.replace(/\.(jpg|png|gif)$/, '-thumb.$1');
    // await writeFile(thumbnailPath, thumbnail);

    return null; // Placeholder
  }
}
