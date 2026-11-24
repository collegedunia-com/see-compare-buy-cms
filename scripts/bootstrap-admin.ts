import 'reflect-metadata';
import 'dotenv/config';
import { INestApplicationContext, Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { AppModule } from '../src/app.module';
import { AuthService } from '../src/auth/auth.service';
import { CreateAuthDto } from '../src/auth/dto/create-auth.dto';

const logger = new Logger('bootstrap-admin');

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} must be set`);
  return value;
}

function defaultSlug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function bootstrapAdmin(): Promise<void> {
  let app: INestApplicationContext | undefined;
  try {
    const username = required('CMS_ADMIN_USERNAME');
    const dto = plainToInstance(CreateAuthDto, {
      name: process.env.CMS_ADMIN_NAME?.trim() || username,
      slug: process.env.CMS_ADMIN_SLUG?.trim() || defaultSlug(username),
      username,
      email: required('CMS_ADMIN_EMAIL'),
      password: required('CMS_ADMIN_PASSWORD'),
      role: 'admin',
    });
    const errors = await validate(dto, {
      whitelist: true,
      forbidNonWhitelisted: true,
    });
    if (errors.length) {
      const details = errors
        .flatMap((error) => Object.values(error.constraints ?? {}))
        .join('; ');
      throw new Error(`Invalid bootstrap admin configuration: ${details}`);
    }

    app = await NestFactory.createApplicationContext(AppModule, {
      logger: ['error', 'warn'],
    });
    await app.get(AuthService).register(dto);
    logger.log(`Created CMS administrator ${username}`);
  } finally {
    await app?.close();
  }
}

bootstrapAdmin().catch((error: unknown) => {
  logger.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
