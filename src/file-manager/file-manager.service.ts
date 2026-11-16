import {
  BadRequestException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { S3Client } from '@aws-sdk/client-s3';
import { ConfigService } from '@nestjs/config';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { v4 as uuidv4 } from 'uuid';
import { mkdir, writeFile } from 'fs/promises';
import { dirname, resolve, sep } from 'path';
import {
  validatePublicFile,
  validatePublicPaths,
} from './file-upload.validator';
import * as fs from 'fs/promises';
import * as path from 'path';

@Injectable()
export class FileManagerService {
  private s3: S3Client;

  logger = new Logger('FileManagerService');

  constructor(private configService: ConfigService) {
    const accessKeyId = this.configService.get('AWS_ACCESS_KEY_ID');
    const secretAccessKey = this.configService.get('AWS_SECRET_ACCESS_KEY');
    const region = this.configService.get('AWS_REGION');
    const endPoint = this.configService.get('AWS_ENDPOINT');
    const userName = this.configService.get('AWS_USER_NAME');

    if (!region || !this.configService.get('AWS_BUCKET_NAME')) return;
    if (Boolean(accessKeyId) !== Boolean(secretAccessKey))
      throw new Error('Both AWS credential values must be configured');

    this.s3 = new S3Client({
      region,
      endpoint: endPoint,
      ...(accessKeyId &&
        secretAccessKey && {
          credentials: {
            accessKeyId,
            secretAccessKey,
          },
        }),
      customUserAgent: userName,
    });
  }

  async uploadImageCKEditor(file: any) {
    if (!this.s3)
      throw new ServiceUnavailableException(
        'S3 uploads are not configured; use /file/public or configure S3',
      );
    const baseUrl = this.configService.get<string>('AWS_CLOUDFRONT_URL');
    if (!baseUrl)
      throw new ServiceUnavailableException(
        'AWS_CLOUDFRONT_URL must be configured for editor uploads',
      );
    const imagePath = await this.upload(file, 'journal', true);
    const url = `${baseUrl.replace(/\/$/, '')}/${imagePath}`;
    return { default: url, url, path: imagePath };
  }

  async upload(
    file: any,
    remoteFolderPath: string = '',
    isRandomName: boolean = false,
  ) {
    if (!this.s3)
      throw new ServiceUnavailableException(
        'S3 uploads are not configured; use /file/public or configure S3',
      );
    try {
      let { originalname } = file;

      if (isRandomName) {
        const extension = originalname.split('.').pop() || '';
        originalname = `${uuidv4()}.${extension}`;
      }

      const bucketS3 = this.configService.get('AWS_BUCKET_NAME');
      await this.uploadS3(
        file.buffer,
        remoteFolderPath,
        bucketS3,
        originalname,
        file.mimetype,
      );

      if (remoteFolderPath) {
        return `${remoteFolderPath}/${originalname}`;
      } else {
        return `${originalname}`;
      }
    } catch (error) {
      this.logger.error('S3 upload failed');
      throw new ServiceUnavailableException(
        'Unable to upload file to object storage',
      );
    }
  }

  async uploadS3(
    file: any,
    folderPath: string,
    bucket: string,
    key: string,
    contentType: string = 'application/octet-stream',
  ) {
    return this.s3.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: folderPath ? `${folderPath}/${key}` : key,
        Body: file,
        ContentType: contentType,
      }),
    );
  }

  async uploadPublic(files: Express.Multer.File[], paths: string[]) {
    if (!files?.length) {
      throw new BadRequestException('No files uploaded');
    }

    if (!paths || paths.length !== files.length) {
      throw new BadRequestException('Files and paths count must match');
    }

    const normalizedPaths = validatePublicPaths(paths);
    files.forEach((file, i) => {
      validatePublicFile(file);
      validatePublicFile({ ...file, originalname: normalizedPaths[i] });
      if (
        path.extname(file.originalname).toLowerCase() !==
        path.extname(normalizedPaths[i]).toLowerCase()
      ) {
        throw new BadRequestException(
          'Destination extension must match the uploaded file',
        );
      }
    });

    const uploadRoot = resolve(
      this.configService.getOrThrow('PUBLIC_UPLOAD_PATH'),
    );

    const publicUrl = this.configService.getOrThrow('PUBLIC_UPLOAD_URL');

    const uploaded = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const relativePath = normalizedPaths[i];

      validatePublicFile(file);

      const filePath = resolve(uploadRoot, relativePath);

      if (!filePath.startsWith(uploadRoot + sep)) {
        throw new BadRequestException('Invalid file path');
      }

      await mkdir(dirname(filePath), {
        recursive: true,
      });

      await writeFile(filePath, file.buffer);

      uploaded.push({
        path: relativePath,
        url: `${String(publicUrl).replace(/\/$/, '')}/${relativePath}`,
      });
    }

    return {
      message: 'Files uploaded successfully',
      files: uploaded,
    };
  }

  async buildTree(dir: string): Promise<any[]> {
    const entries = await fs.readdir(dir, {
      withFileTypes: true,
    });

    const tree = [];

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        tree.push({
          name: entry.name,
          type: 'directory',
          children: await this.buildTree(fullPath),
        });
      } else if (entry.isFile()) {
        tree.push({
          name: entry.name,
          type: 'file',
        });
      }
    }

    return tree;
  }
}
