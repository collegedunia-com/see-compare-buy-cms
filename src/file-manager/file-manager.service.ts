import {
  BadRequestException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { S3Client } from '@aws-sdk/client-s3';
import { ConfigService } from '@nestjs/config';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { randomUUID } from 'crypto';
import {
  validatePublicFile,
  validatePublicPaths,
} from './file-upload.validator';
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

    if (
      !accessKeyId ||
      !secretAccessKey ||
      !region ||
      !endPoint ||
      !userName ||
      !this.configService.get('AWS_BUCKET_NAME') ||
      !this.configService.get('AWS_CLOUDFRONT_URL')
    )
      throw new Error('AWS environment variables are not set');

    this.s3 = new S3Client({
      region,
      endpoint: endPoint,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
      customUserAgent: userName,
    });
  }

  async uploadImageCKEditor(file: any) {
    validatePublicFile(file);
    if (!this.s3)
      throw new ServiceUnavailableException('S3 uploads are not configured');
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
      throw new ServiceUnavailableException('S3 uploads are not configured');
    try {
      let { originalname } = file;

      if (isRandomName) {
        const extension = originalname.split('.').pop() || '';
        originalname = `${randomUUID()}.${extension}`;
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

    return this.uploadPublicToObjectStorage(files, normalizedPaths);
  }

  private async uploadPublicToObjectStorage(
    files: Express.Multer.File[],
    normalizedPaths: string[],
  ) {
    if (!this.s3)
      throw new ServiceUnavailableException(
        'Object storage is not configured for public uploads',
      );

    const bucket = this.configService.getOrThrow<string>('AWS_BUCKET_NAME');
    const cdnUrl = this.configService.getOrThrow<string>('AWS_CLOUDFRONT_URL');
    const uploaded = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const relativePath = normalizedPaths[i];
        await this.uploadS3(
          files[i].buffer,
          '',
          bucket,
          relativePath,
          files[i].mimetype,
        );
        uploaded.push({
          path: relativePath,
          url: `${cdnUrl.replace(/\/$/, '')}/${relativePath}`,
        });
      }
    } catch (error) {
      this.logger.error('Public object-storage upload failed');
      throw new ServiceUnavailableException(
        'Unable to upload public file to object storage',
      );
    }

    return {
      message: 'Files uploaded successfully',
      files: uploaded,
    };
  }
}
