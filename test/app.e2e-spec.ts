import {
  INestApplication,
  ServiceUnavailableException,
  ValidationPipe,
} from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { getModelToken, SequelizeModule } from '@nestjs/sequelize';
import { Test } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import * as cookieParser from 'cookie-parser';
import { createHash } from 'crypto';
import * as jsonwebtoken from 'jsonwebtoken';
import * as request from 'supertest';
import { AuthModule } from '../src/auth/auth.module';
import { AuthGuard } from '../src/auth/guards/auth.guard';
import { Author } from '../src/authors/models/author.model';
import { JwtModule } from '../src/jwt/jwt.module';
import { JwtService } from '../src/jwt/jwt.service';
import { RedisService } from '../src/redis/redis.service';

const secret = 'test-only-cms-auth-secret-at-least-32-characters';
const password = 'StrongPassword1!';
const originalHash = bcrypt.hashSync(password, 4);

const cookies = (response: request.Response): string[] =>
  (response.headers['set-cookie'] as unknown as string[]).map(
    (value) => value.split(';')[0],
  );
const cookie = (values: string[], name: string): string =>
  values.find((value) => value.startsWith(`${name}=`))!.slice(name.length + 1);

describe('CMS JWT authentication (MySQL and Redis mocked)', () => {
  let app: INestApplication;
  let jwt: JwtService;
  let author: any;
  let store: Map<string, string>;
  let unavailable: boolean;
  let redis: any;

  const authorRecord = () => ({
    id: 1,
    name: 'CMS Author',
    username: 'author1',
    email: 'author@example.com',
    slug: 'cms-author',
    role: 'admin',
    passwordHash: originalHash,
    deactivatedAt: null,
    get() {
      return {
        id: this.id,
        name: this.name,
        username: this.username,
        email: this.email,
        slug: this.slug,
        role: this.role,
        passwordHash: this.passwordHash,
      };
    },
    async update(values: object) {
      Object.assign(this, values);
      return this;
    },
  });

  beforeAll(async () => {
    const privateAuthors = {
      findByPk: jest.fn(async (id) => (id === author.id ? author : null)),
      findOne: jest.fn(async ({ where }) =>
        where.username === author.username && !author.deactivatedAt
          ? author
          : null,
      ),
    };
    const authors = {
      unscoped: () => privateAuthors,
      findByPk: jest.fn(async (id) => {
        if (id !== author.id) return null;
        const { passwordHash: ignored, ...profile } = author.get();
        void ignored;
        return profile;
      }),
    };
    redis = {
      setRaw: jest.fn(async (key, value) => {
        if (unavailable)
          throw new ServiceUnavailableException(
            'Authentication session storage is unavailable',
          );
        store.set(key, value);
      }),
      replaceIfMatches: jest.fn(async (key, expected, replacement) => {
        if (unavailable)
          throw new ServiceUnavailableException(
            'Authentication session storage is unavailable',
          );
        if (store.get(key) !== expected) return false;
        store.set(key, replacement);
        return true;
      }),
      deleteIfMatches: jest.fn(async (key, expected) => {
        if (store.get(key) === expected) store.delete(key);
      }),
    };
    const module = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          ignoreEnvFile: true,
          load: [
            () => ({
              JWT_SECRET: secret,
              JWT_ACCESS_EXPIRES_IN: '15m',
              NODE_ENV: 'test',
              CORS_ORIGIN: 'http://localhost:3000',
            }),
          ],
        }),
        SequelizeModule.forFeature([Author]),
        AuthModule,
        JwtModule,
      ],
      providers: [{ provide: APP_GUARD, useClass: AuthGuard }],
    })
      .overrideProvider(getModelToken(Author))
      .useValue(authors)
      .overrideProvider(RedisService)
      .useValue(redis)
      .compile();
    app = module.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.use(cookieParser());
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    );
    await app.listen(0, '127.0.0.1');
    jwt = app.get(JwtService);
  });

  beforeEach(() => {
    author = authorRecord();
    store = new Map();
    unavailable = false;
    jest.clearAllMocks();
  });

  afterAll(async () => {
    await app?.close();
  });

  const login = async () =>
    request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ username: 'author1', password })
      .expect(200);

  it('sets HTTP-only access and refresh cookies without exposing passwords or refresh tokens in JSON', async () => {
    const response = await login();
    const values = response.headers['set-cookie'] as unknown as string[];
    expect(values).toHaveLength(2);
    for (const value of values) expect(value).toMatch(/HttpOnly/);
    expect(values[0]).toMatch(/Max-Age=900/);
    expect(values[1]).toMatch(/Max-Age=604800/);
    expect(response.body.user).toMatchObject({ id: 1, role: 'admin' });
    expect(response.body.user.passwordHash).toBeUndefined();
    expect(response.body.refresh_token).toBeUndefined();
    const refresh = cookie(cookies(response), 'refresh_token');
    expect(store.get('refresh_token:1')).toBe(
      createHash('sha256').update(refresh).digest('hex'),
    );
    expect(redis.setRaw).toHaveBeenCalledWith(
      'refresh_token:1',
      expect.any(String),
      604800,
    );
  });

  it('accepts access cookies and bearer access tokens', async () => {
    const values = cookies(await login());
    await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Cookie', values)
      .expect(200);
    await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${cookie(values, 'access_token')}`)
      .expect(200);
  });

  it('rejects invalid credentials and missing sessions', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ username: 'author1', password: 'Wrong' })
      .expect(401);
    await request(app.getHttpServer()).get('/api/v1/auth/me').expect(401);
    await request(app.getHttpServer()).post('/api/v1/auth/refresh').expect(401);
  });

  it('rotates both cookies and rejects a used refresh token', async () => {
    const initial = cookies(await login());
    const response = await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', initial)
      .expect(200);
    const renewed = cookies(response);
    expect(cookie(renewed, 'access_token')).not.toBe(
      cookie(initial, 'access_token'),
    );
    expect(cookie(renewed, 'refresh_token')).not.toBe(
      cookie(initial, 'refresh_token'),
    );
    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', initial)
      .expect(401);
    await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Cookie', renewed)
      .expect(200);
  });

  it('allows only one concurrent rotation of the same refresh token', async () => {
    const values = cookies(await login());
    const results = await Promise.all([
      request(app.getHttpServer())
        .post('/api/v1/auth/refresh')
        .set('Cookie', values),
      request(app.getHttpServer())
        .post('/api/v1/auth/refresh')
        .set('Cookie', values),
    ]);
    expect(results.map((result) => result.status).sort()).toEqual([200, 401]);
  });

  it('rejects refresh tokens as access tokens and access tokens as refresh tokens', async () => {
    const values = cookies(await login());
    await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${cookie(values, 'refresh_token')}`)
      .expect(401);
    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', `refresh_token=${cookie(values, 'access_token')}`)
      .expect(401);
  });

  it('rejects expired and tampered tokens', async () => {
    const values = cookies(await login());
    const token = cookie(values, 'access_token');
    const claims = jwt.verifyToken(token);
    const { exp, iat, ...payload } = claims;
    void exp;
    void iat;
    const expired = jsonwebtoken.sign(payload, secret, { expiresIn: -1 });
    await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${expired}`)
      .expect(401);
    await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token.slice(0, -5)}xxxxx`)
      .expect(401);
  });

  it('rejects website-purpose tokens even when signed with the same secret', async () => {
    const values = cookies(await login());
    const { exp, iat, ...claims } = jwt.verifyToken(
      cookie(values, 'access_token'),
    );
    void exp;
    void iat;
    const token = jsonwebtoken.sign({ ...claims, purpose: 'website' }, secret, {
      expiresIn: 900,
    });
    await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(401);
  });

  it('blocks inactive authors from both access and refresh', async () => {
    const values = cookies(await login());
    author.deactivatedAt = new Date();
    await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Cookie', values)
      .expect(401);
    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', values)
      .expect(401);
  });

  it('invalidates access and refresh tokens after a password change', async () => {
    const values = cookies(await login());
    author.passwordHash = 'changed-password-hash';
    await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Cookie', values)
      .expect(401);
    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', values)
      .expect(401);
  });

  it('uses the current author role for permissions and refreshed tokens', async () => {
    const values = cookies(await login());
    author.role = 'user';
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .set('Cookie', values)
      .send({})
      .expect(403);
    const response = await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', values)
      .expect(200);
    expect(jwt.verifyToken(response.body.access_token).role).toBe('user');
  });

  it('replaces the previous refresh session when the author signs in again', async () => {
    const old = cookies(await login());
    const current = cookies(await login());
    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', old)
      .expect(401);
    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', current)
      .expect(200);
  });

  it('revokes refresh on logout even if the access cookie has expired', async () => {
    const values = cookies(await login());
    const response = await request(app.getHttpServer())
      .post('/api/v1/auth/logout')
      .set('Cookie', `refresh_token=${cookie(values, 'refresh_token')}`)
      .expect(200);
    expect(store.size).toBe(0);
    expect(response.headers['set-cookie']).toEqual(
      expect.arrayContaining([
        expect.stringContaining('access_token=;'),
        expect.stringContaining('refresh_token=;'),
      ]),
    );
    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', values)
      .expect(401);
  });

  it('does not let an old logout revoke a newer refresh session', async () => {
    const old = cookies(await login());
    const current = cookies(await login());
    await request(app.getHttpServer())
      .post('/api/v1/auth/logout')
      .set('Cookie', old)
      .expect(200);
    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', current)
      .expect(200);
  });

  it('rejects untrusted origins for login, refresh, logout, and cookie-authenticated mutations', async () => {
    const values = cookies(await login());
    for (const path of ['login', 'refresh', 'logout', 'register']) {
      await request(app.getHttpServer())
        .post(`/api/v1/auth/${path}`)
        .set('Cookie', values)
        .set('Origin', 'https://untrusted.example.com')
        .send(path === 'login' ? { username: 'author1', password } : {})
        .expect(403);
    }
  });

  it('does not issue or rotate tokens while session storage is unavailable', async () => {
    const values = cookies(await login());
    unavailable = true;
    const failed = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ username: 'author1', password })
      .expect(503);
    expect(failed.headers['set-cookie']).toBeUndefined();
    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', values)
      .expect(503);
    unavailable = false;
    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', values)
      .expect(200);
  });

  it('sets Secure cookies in production', async () => {
    const config = app.get(ConfigService);
    const previous = config.get('NODE_ENV');
    config.set('NODE_ENV', 'production');
    try {
      const response = await login();
      for (const value of response.headers['set-cookie'] as unknown as string[])
        expect(value).toContain('Secure');
    } finally {
      config.set('NODE_ENV', previous);
    }
  });
});
