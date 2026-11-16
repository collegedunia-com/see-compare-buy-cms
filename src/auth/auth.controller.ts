import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ApiBearerAuth,
  ApiCookieAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { CookieOptions, Request, Response } from 'express';
import { JwtService, CmsTokenPair } from '../jwt/jwt.service';
import { AuthService } from './auth.service';
import { CreateAuthDto } from './dto/create-auth.dto';
import { LoginDto } from './dto/login.dto';
import { Public } from './guards/auth.decorator';
import { AdminGuard } from './guards/admin.guard';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  private cookieOptions(ttl?: number): CookieOptions {
    return {
      httpOnly: true,
      secure: this.config.get('NODE_ENV') === 'production',
      sameSite: 'lax',
      path: '/',
      ...(ttl !== undefined && { maxAge: ttl * 1000 }),
    };
  }

  private setTokens(response: Response, tokens: CmsTokenPair): void {
    response.cookie(
      'access_token',
      tokens.access_token,
      this.cookieOptions(this.jwt.accessTTL),
    );
    response.cookie(
      'refresh_token',
      tokens.refresh_token,
      this.cookieOptions(this.jwt.refreshTTL),
    );
  }

  @Post('register')
  @ApiBearerAuth()
  @ApiCookieAuth()
  @UseGuards(AdminGuard)
  register(@Body() dto: CreateAuthDto) {
    return this.auth.register(dto);
  }

  @Public()
  @Post('login')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Sign in and set HTTP-only access and refresh cookies',
  })
  async login(
    @Body() dto: LoginDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    this.jwt.assertAllowedOrigin(request);
    const { user, ...tokens } = await this.auth.login(dto);
    this.setTokens(response, tokens);
    return { statusCode: 200, message: 'Login Success', user };
  }

  @Public()
  @Post('refresh')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Rotate the refresh cookie and renew both session cookies',
  })
  async refresh(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    this.jwt.assertAllowedOrigin(request);
    const refreshToken = request.cookies?.refresh_token;
    if (typeof refreshToken !== 'string' || !refreshToken)
      throw new UnauthorizedException('No refresh token');
    const tokens = await this.jwt.refreshTokens(refreshToken);
    this.setTokens(response, tokens);
    return { access_token: tokens.access_token };
  }

  @Public()
  @Post('logout')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Revoke the refresh session and clear session cookies',
  })
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    this.jwt.assertAllowedOrigin(request);
    try {
      await this.jwt.revokeRefreshToken(request.cookies?.refresh_token);
    } finally {
      response.clearCookie('access_token', this.cookieOptions());
      response.clearCookie('refresh_token', this.cookieOptions());
    }
    return { message: 'Logged out successfully' };
  }

  @Get('me')
  @ApiBearerAuth()
  @ApiCookieAuth()
  me(@Req() request: Request & { user: { id: number } }) {
    return this.auth.me(request.user.id);
  }
}
