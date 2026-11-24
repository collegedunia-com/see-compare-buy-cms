import './setup-env';
import { INestApplication } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request = require('supertest');
import { AuthController } from '../src/auth/auth.controller';
import { AuthService } from '../src/auth/auth.service';
import { AdminGuard } from '../src/auth/guards/admin.guard';
import { AuthGuard } from '../src/auth/guards/auth.guard';
import { UserService } from '../src/user/user.service';

describe('VIP-style CMS JWT authentication', () => {
  let app: INestApplication;
  const cmsUser = {
    id: 1,
    name: 'CMS Admin',
    slug: 'cms-admin',
    username: 'admin',
    email: 'admin@example.com',
    role: 'admin' as const,
    passwordHash: 'not-returned',
    get: () => ({
      id: 1,
      name: 'CMS Admin',
      slug: 'cms-admin',
      username: 'admin',
      email: 'admin@example.com',
      role: 'admin',
      passwordHash: 'not-returned',
    }),
  };
  const users = {
    loginUsingUsername: jest.fn().mockResolvedValue(cmsUser),
    findOneById: jest.fn().mockResolvedValue({
      id: 1,
      name: 'CMS Admin',
      username: 'admin',
      email: 'admin@example.com',
      role: 'admin',
    }),
    create: jest.fn(),
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        JwtModule.register({
          global: true,
          secret: process.env.JWT_TOKEN,
          signOptions: { expiresIn: '1d' },
        }),
      ],
      controllers: [AuthController],
      providers: [
        AuthService,
        AuthGuard,
        AdminGuard,
        { provide: UserService, useValue: users },
        { provide: APP_GUARD, useExisting: AuthGuard },
      ],
    }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    await app.init();
  });

  afterAll(async () => app.close());

  it('returns one JWT in the login response and sets no session cookies', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ username: 'admin', password: 'Password1!' })
      .expect(200);

    expect(response.body).toMatchObject({
      statusCode: 200,
      message: 'Login Success',
      user: { id: 1, username: 'admin', role: 'admin' },
    });
    expect(typeof response.body.token).toBe('string');
    expect(response.body.user.passwordHash).toBeUndefined();
    expect(response.headers['set-cookie']).toBeUndefined();
  });

  it('accepts that JWT only through the Bearer header', async () => {
    const login = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ username: 'admin', password: 'Password1!' });

    await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${login.body.token}`)
      .expect(200)
      .expect(({ body }) => expect(body.username).toBe('admin'));

    await request(app.getHttpServer()).get('/api/v1/auth/me').expect(401);
    await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Cookie', `access_token=${login.body.token}`)
      .expect(401);
    await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', 'Bearer invalid-token')
      .expect(401);
  });

  it('has no refresh-session endpoint', async () => {
    await request(app.getHttpServer()).post('/api/v1/auth/refresh').expect(404);
  });
});
