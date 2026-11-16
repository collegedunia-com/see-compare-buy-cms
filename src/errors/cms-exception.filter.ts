import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';
import {
  ForeignKeyConstraintError,
  UniqueConstraintError,
  ValidationError,
} from 'sequelize';
@Catch()
export class CmsExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(CmsExceptionFilter.name);
  catch(error: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse();
    let statusCode = 500;
    let message: string | string[] = 'Internal server error';
    if (error instanceof HttpException) {
      statusCode = error.getStatus();
      const body: any = error.getResponse();
      message = typeof body === 'string' ? body : body.message;
    } else if (error instanceof UniqueConstraintError) {
      statusCode = 409;
      message = 'A record with these unique fields already exists';
    } else if (error instanceof ForeignKeyConstraintError) {
      statusCode = 400;
      message =
        'Record is linked to another record or a referenced record no longer exists';
    } else if (error instanceof ValidationError) {
      statusCode = 400;
      message = 'Invalid record data';
    } else {
      this.logger.error(
        error instanceof Error ? error.message : 'Unexpected CMS error',
      );
    }
    res
      .status(statusCode)
      .json({ statusCode, message, timestamp: new Date().toISOString() });
  }
}
