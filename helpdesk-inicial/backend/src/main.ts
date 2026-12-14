import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  // Valida os DTOs (class-validator) e descarta propriedades não declaradas neles
  app.useGlobalPipes(
    new ValidationPipe({ 
      whitelist: true, 
      transform: true 
    }));
  await app.listen(3001);
}
bootstrap();
