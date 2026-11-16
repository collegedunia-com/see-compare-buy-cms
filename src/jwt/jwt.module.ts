import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { Author } from '../authors/models/author.model';
import { RedisModule } from '../redis/redis.module';
import { JwtService } from './jwt.service';

@Module({
  imports: [ConfigModule, RedisModule, SequelizeModule.forFeature([Author])],
  providers: [JwtService],
  exports: [JwtService],
})
export class JwtModule {}
