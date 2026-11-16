import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ActivityLog } from '../../activity-logs/models/activity-logs.model';

export function redactActivity(value: any): any {
  if (Array.isArray(value)) return value.map(redactActivity);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [
      key,
      /password|token|secret|authorization|cookie|credential/i.test(key)
        ? '[REDACTED]'
        : redactActivity(item),
    ]),
  );
}

export function activityBody(body: unknown): string {
  const serialized = JSON.stringify(redactActivity(body));
  const bytes = Buffer.byteLength(serialized, 'utf8');
  return bytes <= 60000
    ? serialized
    : JSON.stringify({ truncated: true, originalBytes: bytes });
}

@Injectable()
export class ActivityLogsGuard implements CanActivate {
  private readonly logger = new Logger(ActivityLogsGuard.name);
  constructor(
    @InjectModel(ActivityLog) private readonly activities: typeof ActivityLog,
  ) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const { method, user } = request;
    const url = request.originalUrl?.split('?')[0] ?? request.path;
    if (method === 'GET') return true;
    try {
      await this.activities.create({
        method,
        url,
        ip_address: request.ip,
        message: `${user?.username ?? 'Unauthenticated client'} requested ${method} ${url}`,
        body: activityBody(request.body ?? {}),
      });
    } catch {
      this.logger.warn('Unable to write CMS activity log');
    }
    return true;
  }
}
