import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ValidationPipe } from '@nestjs/common/pipes/index.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();

  app.useGlobalPipes(new ValidationPipe({
    whitelist: true, // remove campos não declarados no DTO
    forbidNonWhitelisted: true, // rejeita requisições com campos extras
    transform: true, // converte payloads para instâncias dos DTOs
  }));

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
