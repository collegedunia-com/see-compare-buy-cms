import { BadRequestException } from '@nestjs/common';
import { validatePublicFile } from './file-upload.validator';

function upload(originalname: string, mimetype: string, buffer: Buffer) {
  return {
    originalname,
    mimetype,
    buffer,
    size: buffer.length,
  } as Express.Multer.File;
}

describe('validatePublicFile', () => {
  it('accepts an image whose extension, MIME type and signature agree', () => {
    const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 0]);
    expect(() =>
      validatePublicFile(upload('brand.png', 'image/png', png)),
    ).not.toThrow();
  });

  it.each([
    ['payload.html', 'text/html'],
    ['payload.js', 'application/javascript'],
    ['payload.svg', 'image/svg+xml'],
  ])('rejects active public content: %s', (name, mimetype) => {
    expect(() =>
      validatePublicFile(
        upload(name, mimetype, Buffer.from('<script>alert(1)</script>')),
      ),
    ).toThrow(BadRequestException);
  });

  it('rejects a renamed script with an image extension', () => {
    expect(() =>
      validatePublicFile(
        upload(
          'payload.png',
          'image/png',
          Buffer.from('<script>alert(1)</script>'),
        ),
      ),
    ).toThrow('File content does not match its image type');
  });
});
