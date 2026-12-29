import type { AppConfig } from '@ayurfind/config';
import {
  Module,
  StandardSchemaSerializerInterceptor,
  StandardSchemaValidationPipe,
  type DynamicModule,
} from '@nestjs/common';
import { NestFactory, Reflector } from '@nestjs/core';
import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { CoreModule } from './core/core.module.js';
import { AccountsModule } from './modules/accounts/accounts.module.js';
import { PlacesModule } from './modules/places/places.module.js';
import { HealthController } from './modules/system/health.controller.js';

@Module({})
export class ApiModule {
  static register(config: AppConfig): DynamicModule {
    return {
      module: ApiModule,
      imports: [CoreModule.register(config), AccountsModule, PlacesModule],
      controllers: [HealthController],
    };
  }
}

export async function createApi(config: AppConfig): Promise<NestFastifyApplication> {
  const app = await NestFactory.create<NestFastifyApplication>(
    ApiModule.register(config),
    new FastifyAdapter(),
    // Better Auth reads the raw request, so its module adds the body parser itself.
    { bodyParser: false, logger: ['error', 'warn'] },
  );
  app.useGlobalPipes(new StandardSchemaValidationPipe());
  app.useGlobalInterceptors(new StandardSchemaSerializerInterceptor(app.get(Reflector)));
  app.enableShutdownHooks();

  if (config.NODE_ENV !== 'production') {
    const info = new DocumentBuilder().setTitle('ayurfind API').setVersion('1').build();
    SwaggerModule.setup('docs', app, () => SwaggerModule.createDocument(app, info), {
      ui: false,
      jsonDocumentUrl: 'openapi.json',
    });
  }
  return app;
}
