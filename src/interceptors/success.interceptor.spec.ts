import { CallHandler, ExecutionContext } from '@nestjs/common';
import { firstValueFrom, of } from 'rxjs';
import { SuccessInterceptor } from './success.interceptor';

describe('SuccessInterceptor', () => {
  it('keeps the real 201 status in the response body', async () => {
    const context = {
      switchToHttp: () => ({
        getResponse: () => ({ statusCode: 201 }),
      }),
    } as unknown as ExecutionContext;
    const next = { handle: () => of({ id: 1 }) } as CallHandler<{
      id: number;
    }>;

    const response = await firstValueFrom(
      new SuccessInterceptor().intercept(context, next),
    );

    expect(response).toEqual(
      expect.objectContaining({ statusCode: 201, data: { id: 1 } }),
    );
  });
});
