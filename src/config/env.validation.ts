export function validateEnv(env: Record<string, unknown>) {
  for (const key of ['DB_HOST', 'DB_USERNAME', 'DB_PASSWORD', 'DB_DATABASE']) {
    if (
      typeof env[key] !== 'string' ||
      (key !== 'DB_PASSWORD' && !String(env[key]).trim())
    )
      throw new Error(`${key} must be set`);
  }
  const secret = env.JWT_TOKEN;
  if (typeof secret !== 'string' || secret.length < 32)
    throw new Error('JWT_TOKEN must contain at least 32 characters');
  for (const [key, fallback] of [
    ['DB_PORT', '3306'],
    ['PORT', '5001'],
  ]) {
    const port = Number(env[key] ?? fallback);
    if (!Number.isInteger(port) || port < 1 || port > 65535)
      throw new Error(`${key} must be a valid TCP port`);
  }
  if (env.NODE_ENV === 'production' && !env.CORS_ORIGIN)
    throw new Error('CORS_ORIGIN must be set in production');

  for (const key of [
    'AWS_ACCESS_KEY_ID',
    'AWS_SECRET_ACCESS_KEY',
    'AWS_REGION',
    'AWS_ENDPOINT',
    'AWS_BUCKET_NAME',
    'AWS_USER_NAME',
    'AWS_CLOUDFRONT_URL',
  ]) {
    if (typeof env[key] !== 'string' || !String(env[key]).trim())
      throw new Error(`${key} must be set`);
  }
  return env;
}
