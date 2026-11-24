const defaults: Record<string, string> = {
  NODE_ENV: 'test',
  DB_HOST: '127.0.0.1',
  DB_PORT: '3306',
  DB_USERNAME: 'test',
  DB_PASSWORD: '',
  DB_DATABASE: 'see_compare_buy_test',
  JWT_TOKEN: 'test-only-cms-secret-at-least-32-characters',
  JWT_EXPIRES_IN: '1d',
  CORS_ORIGIN: 'http://localhost:3001',
  AWS_ACCESS_KEY_ID: 'test-access-key',
  AWS_SECRET_ACCESS_KEY: 'test-secret-key',
  AWS_REGION: 'us-east-1',
  AWS_ENDPOINT: 'https://s3.example.com',
  AWS_BUCKET_NAME: 'see-compare-buy-test',
  AWS_USER_NAME: 'seecomparebuy-cms-test',
  AWS_CLOUDFRONT_URL: 'https://cdn.example.com',
};

for (const [key, value] of Object.entries(defaults)) {
  process.env[key] ??= value;
}
