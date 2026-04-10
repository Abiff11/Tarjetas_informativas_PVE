// This bootstrap wires Swagger explicitly because the auth block now has a stable API surface
// and developers need an interactive contract for login and JWT-protected requests.
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { buildHttpCorsOptions } from './config/cors.config';
import { SocketIoAdapter } from './config/socket-io.adapter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  app.enableShutdownHooks();
  app.enableCors(buildHttpCorsOptions(configService));
  app.useWebSocketAdapter(new SocketIoAdapter(app, configService));

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Back Tarjetas API')
    .setDescription(
      'Documentacion de la API de autenticacion y persistencia para tarjetas informativas.',
    )
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'JWT emitido por POST /auth/login.',
      },
      'jwt-auth',
    )
    .build();

  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);

  SwaggerModule.setup('api/docs', app, swaggerDocument, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  await app.listen(process.env.PORT ?? 3000);
  console.log(`Servidor escuchando en el puerto ${process.env.PORT}`);
  console.log(`Documentacion disponible en http://localhost:3000/api/docs`);
}
bootstrap();
