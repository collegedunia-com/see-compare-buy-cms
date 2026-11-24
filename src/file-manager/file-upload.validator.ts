import { BadRequestException } from '@nestjs/common';
import { extname } from 'path';

type ImageRule = {
  mime: string;
  matches(buffer: Buffer): boolean;
};

const IMAGE_RULES: Record<string, ImageRule> = {
  '.png': {
    mime: 'image/png',
    matches: (buffer) =>
      buffer.length >= 8 &&
      buffer
        .subarray(0, 8)
        .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
  },
  '.jpg': {
    mime: 'image/jpeg',
    matches: (buffer) =>
      buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff,
  },
  '.jpeg': {
    mime: 'image/jpeg',
    matches: (buffer) =>
      buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff,
  },
  '.gif': {
    mime: 'image/gif',
    matches: (buffer) =>
      ['GIF87a', 'GIF89a'].includes(buffer.subarray(0, 6).toString('ascii')),
  },
  '.webp': {
    mime: 'image/webp',
    matches: (buffer) =>
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP',
  },
  '.avif': {
    mime: 'image/avif',
    matches: (buffer) =>
      buffer.length >= 12 &&
      buffer.subarray(4, 8).toString('ascii') === 'ftyp' &&
      ['avif', 'avis'].includes(buffer.subarray(8, 12).toString('ascii')),
  },
};

export function validatePublicFile(file: Express.Multer.File) {
  if (file.size > 10 * 1024 * 1024) {
    throw new BadRequestException(`${file.originalname} exceeds 10 MB`);
  }

  const rule = IMAGE_RULES[extname(file.originalname).toLowerCase()];
  if (!rule) {
    throw new BadRequestException(`Invalid file type: ${file.originalname}`);
  }

  if (
    file.mimetype?.toLowerCase() !== rule.mime ||
    !file.buffer ||
    !rule.matches(file.buffer)
  ) {
    throw new BadRequestException(
      `File content does not match its image type: ${file.originalname}`,
    );
  }
}

export function validatePublicPaths(paths: string[]) {
  const foldersByLevel = new Map<number, string>();

  for (const path of paths) {
    if (typeof path !== 'string')
      throw new BadRequestException('Each upload path must be a string');
    const normalized = path.replace(/\\/g, '/');

    if (
      normalized.startsWith('/') ||
      normalized.includes('../') ||
      normalized.includes('/..') ||
      normalized.includes('./') ||
      normalized.includes('//')
    ) {
      throw new BadRequestException('Invalid file path');
    }

    const parts = normalized.split('/');
    if (
      parts.some(
        (part) =>
          !part ||
          part === '.' ||
          part === '..' ||
          !/^[a-zA-Z0-9_.-]+$/.test(part),
      )
    ) {
      throw new BadRequestException('Invalid file path');
    }

    const folders = parts.slice(0, -1);

    if (folders.length > 3) {
      throw new BadRequestException('Maximum 3 folder levels allowed');
    }

    folders.forEach((folder, index) => {
      const existingFolder = foldersByLevel.get(index);

      if (existingFolder && existingFolder !== folder) {
        throw new BadRequestException(
          `Only one folder is allowed at level ${index + 1}`,
        );
      }

      foldersByLevel.set(index, folder);
    });
  }

  return paths.map((path) => path.replace(/\\/g, '/'));
}
