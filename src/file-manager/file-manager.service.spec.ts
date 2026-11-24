import {
  BadRequestException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { FileManagerService } from './file-manager.service';

const upload = (buffer: Buffer) =>
  ({
    originalname: 'editor.png',
    mimetype: 'image/png',
    buffer,
    size: buffer.length,
  }) as Express.Multer.File;

describe('FileManagerService editor uploads', () => {
  const values = {
    AWS_ACCESS_KEY_ID: 'access-key',
    AWS_SECRET_ACCESS_KEY: 'secret-key',
    AWS_REGION: 'us-east-1',
    AWS_ENDPOINT: 'https://s3.example.com',
    AWS_BUCKET_NAME: 'see-compare-buy',
    AWS_USER_NAME: 'seecomparebuy-cms',
    AWS_CLOUDFRONT_URL: 'https://cdn.seecomparebuy.com',
  };
  const config = {
    get: jest.fn((key: keyof typeof values) => values[key]),
    getOrThrow: jest.fn((key: keyof typeof values) => {
      if (!values[key]) throw new Error(`${key} is required`);
      return values[key];
    }),
  };
  let service: FileManagerService;

  beforeEach(() => {
    service = new FileManagerService(config as any);
  });

  it('rejects spoofed image content before attempting storage', async () => {
    await expect(
      service.uploadImageCKEditor(upload(Buffer.from('<script>bad</script>'))),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('accepts a valid signature and then reports missing storage', async () => {
    const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 0]);
    (service as any).s3 = undefined;
    await expect(
      service.uploadImageCKEditor(upload(png)),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
  });

  it('uploads a public image at its exact CDN-relative object key', async () => {
    const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 0]);
    const send = jest.fn().mockResolvedValue({});
    (service as any).s3 = { send };

    const result = await service.uploadPublic(
      [upload(png)],
      ['categories/example.png'],
    );

    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls[0][0].input).toMatchObject({
      Bucket: 'see-compare-buy',
      Key: 'categories/example.png',
      ContentType: 'image/png',
    });
    expect(result.files).toEqual([
      {
        path: 'categories/example.png',
        url: 'https://cdn.seecomparebuy.com/categories/example.png',
      },
    ]);
  });
});
