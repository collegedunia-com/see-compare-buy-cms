# See Compare Buy CMS API

NestJS API used by the internal See Compare Buy content-management frontend. It
shares the public website's MySQL database, but exposes authenticated editing,
website-user moderation, saved-item inspection, file uploads and audit logs.

All application routes use the `/api/v1` prefix. Swagger is available at
`/docs` while the application is running.

## Requirements

- Node.js 20 or 22 (the production server currently uses Node.js 22)
- MySQL 8

## Local setup

```bash
npm ci
cp .env.example .env
```

Set the existing website database, JWT and CORS values in `.env`. `JWT_TOKEN`
must be at least 32 characters. Authentication follows the VIP Fortunes CMS
flow: login returns one JWT and the frontend sends it in the
`Authorization: Bearer <token>` header.

Import the public website database first, then apply the CMS support migration:

```bash
mysql -u YOUR_USER -p YOUR_DATABASE < migrations/001_cms_support.sql
```

The migration is idempotent. It adds CMS authentication columns to `authors`
and creates `activity_logs`; it does not duplicate public website tables.

Create the first administrator by setting the following values in `.env`:

```dotenv
CMS_ADMIN_USERNAME=admin
CMS_ADMIN_EMAIL=admin@example.com
CMS_ADMIN_PASSWORD=replace-with-a-strong-password
# Optional: defaults are derived from the username
CMS_ADMIN_NAME=Administrator
CMS_ADMIN_SLUG=administrator
```

Then run:

```bash
npm run bootstrap:admin
npm run start:dev
```

The bootstrap command is only for the first administrator. Further CMS users
are created through the authenticated `POST /api/v1/auth/register` endpoint.

## Managed resources

- CMS authentication and CMS-author accounts
- Authors, major categories and minor categories
- Brands, brand specifications and brand images
- Blogs, publication status and blog relationships
- Website users, their saved blogs and their saved brands
- Activity logs and dashboard/home data
- S3-compatible public file uploads

Brand and major-category image fields store paths relative to the configured
CDN (for example `brands/12-image%20(1).jpg`). Do not store a CDN origin or a
leading slash in these fields. The website frontend is responsible for joining
the relative path to its CDN URL.

All CMS image uploads are written directly to the S3-compatible bucket that
backs the configured CDN. The API requires `AWS_ACCESS_KEY_ID`,
`AWS_SECRET_ACCESS_KEY`, `AWS_REGION`, `AWS_ENDPOINT`, `AWS_BUCKET_NAME`,
`AWS_USER_NAME` and `AWS_CLOUDFRONT_URL` at startup. A successful upload keeps
the relative object key in MySQL and returns its complete CDN URL to the CMS.

## Commands

```bash
npm run start:dev       # watch mode
npm run build           # production build
npm run start:prod      # run dist/main.js
npm run lint            # ESLint
npm test -- --runInBand
npm run test:e2e -- --runInBand
```

For production, build after pulling changes and restart the PM2 process. Apply
new numbered SQL migrations before restarting code that depends on them.
