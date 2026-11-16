import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectModel } from '@nestjs/sequelize';
import { JwtService } from '../../jwt/jwt.service';
import { User } from '../../user/models/user.model';
import { credentialVersion } from '../../user/user.service';
import { IS_PUBLIC_KEY } from './auth.decorator';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly reflector: Reflector,
    @InjectModel(User) private readonly users: typeof User,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (
      this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
        context.getHandler(),
        context.getClass(),
      ])
    )
      return true;
    const request = context.switchToHttp().getRequest();
    const authorization = request.headers.authorization;
    let token: string;
    if (authorization !== undefined) {
      const [scheme, value, extra] = authorization.split(' ');
      if (scheme !== 'Bearer' || !value || extra)
        throw new UnauthorizedException();
      token = value;
    } else {
      token = request.cookies?.access_token;
      if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method))
        this.jwt.assertAllowedOrigin(request);
    }
    if (typeof token !== 'string' || !token) throw new UnauthorizedException();
    const payload = this.jwt.verifyToken(token);
    const user = await this.users.unscoped().findByPk(payload.user_id);
    if (
      !user?.passwordHash ||
      user.deactivatedAt ||
      payload.version !== credentialVersion(user.passwordHash)
    ) {
      throw new UnauthorizedException('CMS session is no longer active');
    }
    request.user = {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    };
    return true;
  }
}
