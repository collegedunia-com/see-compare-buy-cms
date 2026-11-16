import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/sequelize';
import { createHash, randomUUID } from 'crypto';
import { Request } from 'express';
import * as jwt from 'jsonwebtoken';
import { Author } from '../authors/models/author.model';
import { jwtAccessTtlSeconds } from '../config/env.validation';
import { RedisService } from '../redis/redis.service';
import { credentialVersion } from '../user/user.service';

export interface CmsTokenPayload extends jwt.JwtPayload {
  user_id: number;
  role: 'admin' | 'user';
  purpose: 'cms';
  type: 'access' | 'refresh';
  version: string;
  jti: string;
}

export interface CmsTokenPair {
  access_token: string;
  refresh_token: string;
}

@Injectable()
export class JwtService {
  readonly refreshTTL = 7 * 24 * 60 * 60;
  private readonly issuer = 'seecomparebuy-cms';

  constructor(
    private readonly config: ConfigService,
    private readonly redis: RedisService,
    @InjectModel(Author) private readonly authors: typeof Author,
  ) {}

  private get jwtSecret(): string {
    const secret =
      this.config.get<string>('JWT_SECRET') ||
      this.config.get<string>('CMS_JWT_SECRET') ||
      this.config.get<string>('JWT_TOKEN');
    if (!secret || secret.length < 32)
      throw new Error('JWT_SECRET must contain at least 32 characters');
    return secret;
  }

  get accessTTL(): number {
    return jwtAccessTtlSeconds(this.config.get('JWT_ACCESS_EXPIRES_IN'));
  }

  private sessionKey(userId: number): string {
    return `refresh_token:${userId}`;
  }

  private tokenHash(token: string): string {
    // Hash the complete token; refresh tokens are longer than bcrypt's input limit.
    return createHash('sha256').update(token).digest('hex');
  }

  private signTokens(
    user: Pick<Author, 'id' | 'role' | 'passwordHash'>,
  ): CmsTokenPair {
    const payload = {
      user_id: user.id,
      role: user.role,
      purpose: 'cms',
      version: credentialVersion(user.passwordHash),
    };
    const sign = (type: 'access' | 'refresh', expiresIn: number) =>
      jwt.sign({ ...payload, type }, this.jwtSecret, {
        algorithm: 'HS256',
        expiresIn,
        jwtid: randomUUID(),
        issuer: this.issuer,
        audience: this.issuer,
      });
    return {
      access_token: sign('access', this.accessTTL),
      refresh_token: sign('refresh', this.refreshTTL),
    };
  }

  async generateTokens(
    user: Pick<Author, 'id' | 'role' | 'passwordHash'>,
  ): Promise<CmsTokenPair> {
    const tokens = this.signTokens(user);
    await this.redis.setRaw(
      this.sessionKey(user.id),
      this.tokenHash(tokens.refresh_token),
      this.refreshTTL,
    );
    return tokens;
  }

  private verify(token: string, type: 'access' | 'refresh'): CmsTokenPayload {
    try {
      const payload = jwt.verify(token, this.jwtSecret, {
        algorithms: ['HS256'],
        issuer: this.issuer,
        audience: this.issuer,
      });
      if (
        typeof payload === 'string' ||
        payload.purpose !== 'cms' ||
        payload.type !== type ||
        !Number.isSafeInteger(payload.user_id) ||
        payload.user_id < 1 ||
        !['admin', 'user'].includes(payload.role) ||
        typeof payload.version !== 'string' ||
        typeof payload.jti !== 'string' ||
        typeof payload.exp !== 'number'
      )
        throw new Error('Invalid claims');
      return payload as CmsTokenPayload;
    } catch {
      throw new UnauthorizedException(`Invalid or expired ${type} token`);
    }
  }

  verifyToken(token: string): CmsTokenPayload {
    return this.verify(token, 'access');
  }

  async refreshTokens(refreshToken: string): Promise<CmsTokenPair> {
    const payload = this.verify(refreshToken, 'refresh');
    const user = await this.authors.unscoped().findByPk(payload.user_id);
    if (
      !user?.passwordHash ||
      user.deactivatedAt ||
      credentialVersion(user.passwordHash) !== payload.version
    ) {
      throw new UnauthorizedException('CMS session is no longer active');
    }
    const tokens = this.signTokens(user);
    const rotated = await this.redis.replaceIfMatches(
      this.sessionKey(user.id),
      this.tokenHash(refreshToken),
      this.tokenHash(tokens.refresh_token),
      this.refreshTTL,
    );
    if (!rotated)
      throw new UnauthorizedException('Invalid or expired refresh token');
    return tokens;
  }

  async revokeRefreshToken(token?: string): Promise<void> {
    if (!token) return;
    let payload: CmsTokenPayload;
    try {
      payload = this.verify(token, 'refresh');
    } catch {
      return;
    }
    await this.redis.deleteIfMatches(
      this.sessionKey(payload.user_id),
      this.tokenHash(token),
    );
  }

  assertAllowedOrigin(request: Request): void {
    const origin = request.get('origin');
    if (!origin) return;
    const allowed = String(
      this.config.get('CORS_ORIGIN') || 'http://localhost:3000',
    )
      .split(',')
      .map((value) => value.trim());
    try {
      if (
        new URL(origin).host === request.get('host') ||
        allowed.includes(origin)
      )
        return;
    } catch {
      /* Reject malformed origins below. */
    }
    throw new ForbiddenException('Request origin is not allowed');
  }
}
