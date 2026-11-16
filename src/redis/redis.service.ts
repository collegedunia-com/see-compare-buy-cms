import {
  Injectable,
  Logger,
  OnModuleDestroy,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private readonly redis: Redis;

  constructor(config: ConfigService) {
    const options = {
      keyPrefix: config.get<string>('REDIS_PREFIX') || 'seecomparebuy:cms:',
      lazyConnect: true,
      connectTimeout: 5000,
      maxRetriesPerRequest: 1,
    };
    const url = config.get<string>('REDIS_URL');
    this.redis = url
      ? new Redis(url, options)
      : new Redis({
          ...options,
          host: config.get<string>('REDIS_HOST') || '127.0.0.1',
          port: Number(config.get('REDIS_PORT') || 6379),
          username: config.get<string>('REDIS_USERNAME') || undefined,
          password: config.get<string>('REDIS_PASSWORD') || undefined,
          ...(String(config.get('REDIS_TLS')) === 'true' && { tls: {} }),
        });
    this.redis.on('error', () =>
      this.logger.warn('Redis session storage connection failed'),
    );
  }

  private async execute<T>(operation: () => Promise<T>): Promise<T> {
    try {
      return await operation();
    } catch {
      throw new ServiceUnavailableException(
        'Authentication session storage is unavailable',
      );
    }
  }

  async setRaw(key: string, value: string, ttl: number): Promise<void> {
    await this.execute(() => this.redis.set(key, value, 'EX', ttl));
  }

  async replaceIfMatches(
    key: string,
    expected: string,
    replacement: string,
    ttl: number,
  ): Promise<boolean> {
    const result = await this.execute(() =>
      this.redis.eval(
        `if redis.call('GET', KEYS[1]) == ARGV[1] then
         redis.call('SET', KEYS[1], ARGV[2], 'EX', ARGV[3])
         return 1
       end
       return 0`,
        1,
        key,
        expected,
        replacement,
        ttl,
      ),
    );
    return result === 1;
  }

  async deleteIfMatches(key: string, expected: string): Promise<void> {
    await this.execute(() =>
      this.redis.eval(
        `if redis.call('GET', KEYS[1]) == ARGV[1] then
         return redis.call('DEL', KEYS[1])
       end
       return 0`,
        1,
        key,
        expected,
      ),
    );
  }

  onModuleDestroy(): void {
    this.redis.disconnect();
  }
}
