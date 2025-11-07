import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

// === Thêm 2 dòng này để import ===
import { ExpressAdapter } from '@nestjs/platform-express';
import express = require('express');

// === Thêm dòng này ===
const server = express();

async function bootstrap() {
  const app = await NestFactory.create(
    AppModule,
    // === Sửa dòng này ===
    new ExpressAdapter(server), // Gắn Nest vào server express
  );

  // === Giữ nguyên cài đặt của bạn ===
  app.enableCors();
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: false }),
  );
  // ===============================

  // === Sửa `app.listen` thành `app.init` ===
  await app.init();
}
bootstrap();

// === Thêm dòng này ở cuối cùng (QUAN TRỌNG) ===
export default server;