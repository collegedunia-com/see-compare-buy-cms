import { Injectable } from '@nestjs/common';
import { JwtService } from '../jwt/jwt.service';
import { UserService, safeCmsUser } from '../user/user.service';
import { CreateAuthDto } from './dto/create-auth.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UserService,
    private readonly jwt: JwtService,
  ) {}

  register(dto: CreateAuthDto) {
    return this.users.create(dto);
  }

  async login(dto: LoginDto) {
    const user = await this.users.loginUsingUsername(
      dto.username,
      dto.password,
    );
    return {
      ...(await this.jwt.generateTokens(user)),
      user: safeCmsUser(user),
    };
  }

  me(id: number) {
    return this.users.findOneById(id);
  }
}
