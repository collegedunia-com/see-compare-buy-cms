export function jwtAccessTtlSeconds(value: unknown = '15m'): number {
  const text = String(value ?? '15m');
  const match = /^(\d+)(s|m|h|d)?$/.exec(text);
  const units = { s: 1, m: 60, h: 3600, d: 86400 };
  const seconds = match ? Number(match[1]) * units[match[2] ?? 's'] : NaN;
  if (!Number.isSafeInteger(seconds) || seconds < 1 || seconds > 86400) {
    throw new Error(
      'JWT_ACCESS_EXPIRES_IN must be a duration between 1 second and 1 day, for example 15m',
    );
  }
  return seconds;
}

export function validateEnv(env: Record<string, unknown>) {
  for (const key of ['DB_HOST', 'DB_USERNAME', 'DB_PASSWORD', 'DB_DATABASE']) {
    if (
      typeof env[key] !== 'string' ||
      (key !== 'DB_PASSWORD' && !String(env[key]).trim())
    )
      throw new Error(`${key} must be set`);
  }
  const secret = env.JWT_SECRET || env.CMS_JWT_SECRET || env.JWT_TOKEN;
  if (typeof secret !== 'string' || secret.length < 32)
    throw new Error(
      'JWT_SECRET (or CMS_JWT_SECRET / JWT_TOKEN) must contain at least 32 characters',
    );
  jwtAccessTtlSeconds(env.JWT_ACCESS_EXPIRES_IN);
  for (const [key, fallback] of [
    ['DB_PORT', '3306'],
    ['PORT', '5001'],
    ['REDIS_PORT', '6379'],
  ]) {
    const port = Number(env[key] ?? fallback);
    if (!Number.isInteger(port) || port < 1 || port > 65535)
      throw new Error(`${key} must be a valid TCP port`);
  }
  if (env.REDIS_URL && !/^rediss?:\/\//.test(String(env.REDIS_URL)))
    throw new Error('REDIS_URL must use redis:// or rediss://');
  if (env.NODE_ENV === 'production' && !env.CORS_ORIGIN)
    throw new Error('CORS_ORIGIN must be set in production');
  return env;
}
