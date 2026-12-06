import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AuthService } from './auth.service';
import {
  GithubCodeDto,
  LoginDto,
  OauthExchangeDto,
  RefreshTokenDto,
} from './dto/auth.dto';

@ApiTags('Auth')
@Controller('api/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiOperation({ summary: 'Check configured OAuth2 providers' })
  @Get('providers')
  getProviders() {
    return this.authService.getProviderAvailability();
  }

  @ApiOperation({ summary: 'Email and password login (Admin / Local fallback)' })
  @HttpCode(HttpStatus.OK)
  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.loginWithPassword(dto);
  }

  @ApiOperation({ summary: 'Start GitHub OAuth2 login redirect' })
  @Get('github')
  githubRedirect(@Query('next') next: string | undefined, @Res() res: Response) {
    const url = this.authService.getGithubAuthorizeUrl(next);
    return res.redirect(url);
  }

  @ApiOperation({ summary: 'GitHub OAuth2 callback' })
  @Get('github/callback')
  async githubCallback(
    @Query('code') code: string | undefined,
    @Query('state') state: string | undefined,
    @Res() res: Response,
  ) {
    try {
      const { redirectUrl } = await this.authService.handleGithubCallback(
        code,
        state,
      );
      return res.redirect(redirectUrl);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'GitHub login failed';
      const fallback = `${this.authService.getFrontendUrl()}/login?error=${encodeURIComponent(msg)}`;
      return res.redirect(fallback);
    }
  }

  @ApiOperation({ summary: 'Direct GitHub OAuth code exchange (API clients)' })
  @HttpCode(HttpStatus.OK)
  @Post('github')
  githubCodeExchange(@Body() dto: GithubCodeDto) {
    return this.authService.exchangeGithubCodeDirect(dto.code, dto.redirect_uri);
  }

  @ApiOperation({ summary: 'Start Google OAuth2 login redirect' })
  @Get('google')
  googleRedirect(@Query('next') next: string | undefined, @Res() res: Response) {
    const url = this.authService.getGoogleAuthorizeUrl(next);
    return res.redirect(url);
  }

  @ApiOperation({ summary: 'Google OAuth2 callback' })
  @Get('google/callback')
  async googleCallback(
    @Query('code') code: string | undefined,
    @Query('state') state: string | undefined,
    @Res() res: Response,
  ) {
    try {
      const { redirectUrl } = await this.authService.handleGoogleCallback(
        code,
        state,
      );
      return res.redirect(redirectUrl);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google login failed';
      const fallback = `${this.authService.getFrontendUrl()}/login?error=${encodeURIComponent(msg)}`;
      return res.redirect(fallback);
    }
  }

  @ApiOperation({ summary: 'Exchange 60s single-use OAuth code for JWT pair' })
  @HttpCode(HttpStatus.OK)
  @Post('exchange')
  exchangeCode(@Body() dto: OauthExchangeDto) {
    return this.authService.exchangeOauthCode(dto.code);
  }

  @ApiOperation({ summary: 'Rotate refresh token for a fresh JWT session' })
  @HttpCode(HttpStatus.OK)
  @Post('refresh')
  refresh(@Body() dto: RefreshTokenDto) {
    return this.authService.refreshSession(dto.refresh_token);
  }

  @ApiOperation({ summary: 'Logout endpoint' })
  @HttpCode(HttpStatus.OK)
  @Post('logout')
  logout() {
    return { success: true, message: 'Logged out successfully.' };
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get authenticated user profile' })
  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@CurrentUser() user: AuthenticatedUser) {
    return this.authService.getMe(user.id);
  }
}
