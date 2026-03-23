import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Prefijo global para todas las rutas
  app.setGlobalPrefix('api');

  // Validación automática de DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Formato consistente en todas las respuestas exitosas { success, statusCode, data }
  app.useGlobalInterceptors(new ResponseInterceptor());

  // Manejo centralizado de errores — cubre HttpException, TypeORM y errores inesperados
  app.useGlobalFilters(new GlobalExceptionFilter());

  // CORS para el frontend Astro
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:4321',
    credentials: true,
  });

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`🚀 RoboTech Backend corriendo en: http://localhost:${port}/api`);
}

bootstrap();
