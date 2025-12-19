

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { json, urlencoded } from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ✅ REQUIRED for GraphQL
  app.use(json({ limit: '1mb' }));
  app.use(urlencoded({ extended: true }));

  await app.listen(3000);
}
bootstrap();