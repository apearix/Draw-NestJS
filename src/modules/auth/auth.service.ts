import {
  BadRequestException,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { Repository } from 'typeorm';
import { generateSlug } from '../../common/utils/slug.util';
import { AuthProvider, User, UserRole } from '../../entities';
import { LoginDto } from './dto/auth.dto';

export interface PublicUserDto {
  id: string;
  name: string;
  username: string;
  email: string;
  avatar_url: string | null;
  github_url: string | null;
  portfolio_url: string | null;
  bio: string | null;
  role: UserRole;
  created_at: Date;
}

export interface AuthSessionResponse {
  success: boolean;
  access_token: string;
  refresh_token: string;
  session_lifetime_minutes: number;
  user: PublicUserDto;
}

interface OAuthExchangeEntry {
  userId: string;
  expiresAt: number;
}

interface OAuthStatePayload {
  nonce: string;
  next: string;
  iat: number;
}

interface GitHubUserResponse {
  id: number;
  login: string;
  name?: string | null;
  email?: string | null;
  avatar_url?: string | null;
  html_url?: string | null;
  blog?: string | null;
  bio?: string | null;
}

interface GitHubEmailItem {
  email: string;
  primary: boolean;
  verified: boolean;
}

interface GoogleUserResponse {
  id: string;
  email?: string;
  verified_email?: boolean;
  name?: string;
  picture?: string;
}

const OAUTH_CODE_TTL_MS = 60_000;
const OAUTH_STATE_TTL_MS = 600_000;
const ACCESS_EXPIRES_IN = '15m';
const REFRESH_EXPIRES_IN = '7d';

@Injectable()
export class AuthService {
  private readonly oauthCodes = new Map<string, OAuthExchangeEntry>();

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  getFrontendUrl(): string {
    const raw = (
      this.configService.get<string>('FRONTEND_URL') || 'http://localhost:3000'
    )
      .split(',')[0]
      .trim()
      .replace(/\/+$/, '');

    if (raw.startsWith('http://') || raw.startsWith('https://')) {
      return raw;
    }
    return raw.startsWith('localhost') ? `http://${raw}` : `https://${raw}`;
  }

  private getBackendPublicUrl(): string {
    const raw =
      this.configService.get<string>('BACKEND_URL') ||
      `http://localhost:${this.configService.get<string>('PORT') || '3001'}`;
    return raw.trim().replace(/\/+$/, '');
  }

  getProviderAvailability() {
    return {
      githubEnabled: Boolean(
        this.configService.get<string>('GITHUB_CLIENT_ID') &&
          this.configService.get<string>('GITHUB_CLIENT_SECRET'),
      ),
      googleEnabled: Boolean(
        this.configService.get<string>('GOOGLE_CLIENT_ID') &&
          this.configService.get<string>('GOOGLE_CLIENT_SECRET'),
      ),
    };
  }

  sanitizeNextPath(nextPath?: string): string {
    if (!nextPath) return '/';
    const trimmed = nextPath.trim();
    if (!trimmed.startsWith('/') || trimmed.startsWith('//')) {
      return '/';
    }
    return trimmed;
  }

  private getJwtSecret(): string {
    const secret = this.configService.get<string>('JWT_SECRET');
    if (!secret) {
      throw new ServiceUnavailableException('JWT_SECRET is not configured.');
    }
    return secret;
  }

  private signState(nextPath: string): string {
    const payload: OAuthStatePayload = {
      nonce: crypto.randomBytes(12).toString('hex'),
      next: this.sanitizeNextPath(nextPath),
      iat: Date.now(),
    };
    const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString(
      'base64url',
    );
    const sig = crypto
      .createHmac('sha256', this.getJwtSecret())
      .update(encoded)
      .digest('base64url');
    return `${encoded}.${sig}`;
  }

  private verifyState(state?: string): OAuthStatePayload {
    if (!state || !state.includes('.')) {
      throw new BadRequestException('Invalid OAuth state parameter.');
    }
    const [encoded, sig] = state.split('.');
    const expectedSig = crypto
      .createHmac('sha256', this.getJwtSecret())
      .update(encoded)
      .digest('base64url');

    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (
      sigBuf.length !== expBuf.length ||
      !crypto.timingSafeEqual(sigBuf, expBuf)
    ) {
      throw new BadRequestException('OAuth state signature mismatch.');
    }

    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8'),
    ) as OAuthStatePayload;

    if (Date.now() - parsed.iat > OAUTH_STATE_TTL_MS) {
      throw new BadRequestException('OAuth state expired. Please try again.');
    }

    return parsed;
  }

  getGithubAuthorizeUrl(nextPath?: string): string {
    const clientId = this.configService.get<string>('GITHUB_CLIENT_ID');
    if (!clientId) {
      throw new ServiceUnavailableException(
        'GitHub OAuth is not configured (missing GITHUB_CLIENT_ID).',
      );
    }
    const callbackUrl =
      this.configService.get<string>('GITHUB_CALLBACK_URL') ||
      `${this.getBackendPublicUrl()}/api/auth/github/callback`;
    const state = this.signState(nextPath || '/');
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: callbackUrl,
      scope: 'read:user user:email',
      state,
    });
    return `https://github.com/login/oauth/authorize?${params.toString()}`;
  }

  async handleGithubCallback(
    code?: string,
    state?: string,
  ): Promise<{ redirectUrl: string }> {
    if (!code) {
      throw new BadRequestException('Missing GitHub authorization code.');
    }
    const statePayload = this.verifyState(state);
    const user = await this.authenticateWithGithubCode(code);
    const oauthCode = this.issueOneTimeOauthCode(user.id);
    const frontendUrl = this.getFrontendUrl();

    const params = new URLSearchParams({
      code: oauthCode,
      next: statePayload.next,
    });

    return {
      redirectUrl: `${frontendUrl}/auth/callback?${params.toString()}`,
    };
  }

  async exchangeGithubCodeDirect(
    code: string,
    redirectUri?: string,
  ): Promise<AuthSessionResponse> {
    const user = await this.authenticateWithGithubCode(code, redirectUri);
    return this.buildSessionResponse(user);
  }

  private async authenticateWithGithubCode(
    code: string,
    redirectUri?: string,
  ): Promise<User> {
    const clientId = this.configService.get<string>('GITHUB_CLIENT_ID');
    const clientSecret = this.configService.get<string>('GITHUB_CLIENT_SECRET');
    if (!clientId || !clientSecret) {
      throw new ServiceUnavailableException(
        'GitHub OAuth credentials are not configured.',
      );
    }

    const callbackUrl =
      redirectUri ||
      this.configService.get<string>('GITHUB_CALLBACK_URL') ||
      `${this.getBackendPublicUrl()}/api/auth/github/callback`;

    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        redirect_uri: callbackUrl,
      }),
      signal: AbortSignal.timeout(10_000),
    });

    const tokenJson = (await tokenRes.json()) as {
      access_token?: string;
      error_description?: string;
    };

    if (!tokenRes.ok || !tokenJson.access_token) {
      throw new UnauthorizedException(
        tokenJson.error_description || 'GitHub OAuth token exchange failed.',
      );
    }

    const ghHeaders = {
      Authorization: `Bearer ${tokenJson.access_token}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'Apearix-Draw',
    };

    const userRes = await fetch('https://api.github.com/user', {
      headers: ghHeaders,
      signal: AbortSignal.timeout(10_000),
    });

    if (!userRes.ok) {
      throw new UnauthorizedException('Failed to fetch GitHub user profile.');
    }

    const ghUser = (await userRes.json()) as GitHubUserResponse;
    let email = ghUser.email;

    if (!email) {
      const emailRes = await fetch('https://api.github.com/user/emails', {
        headers: ghHeaders,
        signal: AbortSignal.timeout(10_000),
      });
      if (emailRes.ok) {
        const emails = (await emailRes.json()) as GitHubEmailItem[];
        const primary =
          emails.find((e) => e.primary && e.verified) ||
          emails.find((e) => e.verified) ||
          emails[0];
        email = primary?.email || null;
      }
    }

    if (!email) {
      throw new BadRequestException(
        'GitHub account must provide a verified email address.',
      );
    }

    return this.upsertOAuthUser({
      provider: AuthProvider.GITHUB,
      providerId: String(ghUser.id),
      email: email.toLowerCase(),
      name: (ghUser.name || ghUser.login).slice(0, 120),
      preferredUsername: ghUser.login,
      avatarUrl: ghUser.avatar_url || null,
      githubUrl: ghUser.html_url || null,
      portfolioUrl: ghUser.blog ? ghUser.blog.slice(0, 255) : null,
      bio: ghUser.bio ? ghUser.bio.slice(0, 280) : null,
    });
  }

  getGoogleAuthorizeUrl(nextPath?: string): string {
    const clientId = this.configService.get<string>('GOOGLE_CLIENT_ID');
    if (!clientId) {
      throw new ServiceUnavailableException(
        'Google OAuth is not configured (missing GOOGLE_CLIENT_ID).',
      );
    }
    const callbackUrl =
      this.configService.get<string>('GOOGLE_CALLBACK_URL') ||
      `${this.getBackendPublicUrl()}/api/auth/google/callback`;
    const state = this.signState(nextPath || '/');
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: callbackUrl,
      response_type: 'code',
      scope: 'openid email profile',
      access_type: 'offline',
      prompt: 'select_account',
      state,
    });
    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }

  async handleGoogleCallback(
    code?: string,
    state?: string,
  ): Promise<{ redirectUrl: string }> {
    if (!code) {
      throw new BadRequestException('Missing Google authorization code.');
    }
    const statePayload = this.verifyState(state);
    const clientId = this.configService.get<string>('GOOGLE_CLIENT_ID');
    const clientSecret = this.configService.get<string>('GOOGLE_CLIENT_SECRET');
    if (!clientId || !clientSecret) {
      throw new ServiceUnavailableException(
        'Google OAuth credentials are not configured.',
      );
    }

    const callbackUrl =
      this.configService.get<string>('GOOGLE_CALLBACK_URL') ||
      `${this.getBackendPublicUrl()}/api/auth/google/callback`;

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: callbackUrl,
        grant_type: 'authorization_code',
      }),
      signal: AbortSignal.timeout(10_000),
    });

    const tokenJson = (await tokenRes.json()) as {
      access_token?: string;
      error_description?: string;
    };

    if (!tokenRes.ok || !tokenJson.access_token) {
      throw new UnauthorizedException(
        tokenJson.error_description || 'Google OAuth token exchange failed.',
      );
    }

    const userRes = await fetch(
      'https://www.googleapis.com/oauth2/v2/userinfo',
      {
        headers: { Authorization: `Bearer ${tokenJson.access_token}` },
        signal: AbortSignal.timeout(10_000),
      },
    );

    if (!userRes.ok) {
      throw new UnauthorizedException('Failed to fetch Google user profile.');
    }

    const googleUser = (await userRes.json()) as GoogleUserResponse;
    if (!googleUser.email) {
      throw new BadRequestException(
        'Google account must provide a verified email address.',
      );
    }

    const user = await this.upsertOAuthUser({
      provider: AuthProvider.GOOGLE,
      providerId: googleUser.id,
      email: googleUser.email.toLowerCase(),
      name: (googleUser.name || googleUser.email.split('@')[0]).slice(0, 120),
      preferredUsername: googleUser.email.split('@')[0],
      avatarUrl: googleUser.picture || null,
      githubUrl: null,
      portfolioUrl: null,
      bio: null,
    });

    const oauthCode = this.issueOneTimeOauthCode(user.id);
    const params = new URLSearchParams({
      code: oauthCode,
      next: statePayload.next,
    });

    return {
      redirectUrl: `${this.getFrontendUrl()}/auth/callback?${params.toString()}`,
    };
  }

  private async upsertOAuthUser(input: {
    provider: AuthProvider;
    providerId: string;
    email: string;
    name: string;
    preferredUsername: string;
    avatarUrl: string | null;
    githubUrl: string | null;
    portfolioUrl: string | null;
    bio: string | null;
  }): Promise<User> {
    let existing = await this.userRepository.findOne({
      where: [
        { provider: input.provider, provider_id: input.providerId },
        { email: input.email },
      ],
    });

    if (existing) {
      existing.name = input.name || existing.name;
      existing.avatar_url = input.avatarUrl || existing.avatar_url;
      existing.github_url = input.githubUrl || existing.github_url;
      if (!existing.provider_id) {
        existing.provider = input.provider;
        existing.provider_id = input.providerId;
      }
      return this.userRepository.save(existing);
    }

    const username = await this.generateUniqueUsername(input.preferredUsername);
    existing = this.userRepository.create({
      name: input.name,
      username,
      email: input.email,
      avatar_url: input.avatarUrl,
      github_url: input.githubUrl,
      portfolio_url: input.portfolioUrl,
      bio: input.bio,
      provider: input.provider,
      provider_id: input.providerId,
      role: UserRole.USER,
    });

    return this.userRepository.save(existing);
  }

  private async generateUniqueUsername(preferred: string): Promise<string> {
    const base = (generateSlug(preferred) || 'creator').slice(0, 48);
    let candidate = base;
    let attempt = 0;

    while (
      await this.userRepository.findOne({
        where: { username: candidate },
        select: { id: true },
      })
    ) {
      attempt += 1;
      candidate = `${base}-${attempt}`;
    }

    return candidate;
  }

  private issueOneTimeOauthCode(userId: string): string {
    const now = Date.now();
    for (const [key, entry] of this.oauthCodes.entries()) {
      if (entry.expiresAt <= now) {
        this.oauthCodes.delete(key);
      }
    }

    const code = crypto.randomBytes(24).toString('base64url');
    this.oauthCodes.set(code, {
      userId,
      expiresAt: now + OAUTH_CODE_TTL_MS,
    });
    return code;
  }

  async exchangeOauthCode(oauthCode: string): Promise<AuthSessionResponse> {
    const entry = this.oauthCodes.get(oauthCode);
    this.oauthCodes.delete(oauthCode);

    if (!entry || entry.expiresAt <= Date.now()) {
      throw new UnauthorizedException('OAuth exchange code is invalid or expired.');
    }

    const user = await this.userRepository.findOne({
      where: { id: entry.userId },
    });
    if (!user) {
      throw new UnauthorizedException('User account not found.');
    }

    return this.buildSessionResponse(user);
  }

  async loginWithPassword(dto: LoginDto): Promise<AuthSessionResponse> {
    const email = dto.email.trim().toLowerCase();
    const user = await this.userRepository
      .createQueryBuilder('u')
      .addSelect('u.password_hash')
      .where('LOWER(u.email) = LOWER(:email)', { email })
      .getOne();

    if (!user || !user.password_hash) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    const valid = await bcrypt.compare(dto.password, user.password_hash);
    if (!valid) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    return this.buildSessionResponse(user);
  }

  async refreshSession(refreshToken: string): Promise<AuthSessionResponse> {
    try {
      const payload = await this.jwtService.verifyAsync<{
        sub: string;
        tokenType?: string;
      }>(refreshToken, { secret: this.getJwtSecret() });

      if (payload.tokenType !== 'refresh' || !payload.sub) {
        throw new UnauthorizedException('Invalid refresh token.');
      }

      const user = await this.userRepository.findOne({
        where: { id: payload.sub },
      });
      if (!user) {
        throw new UnauthorizedException('User account no longer exists.');
      }

      return this.buildSessionResponse(user);
    } catch {
      throw new UnauthorizedException('Refresh token is invalid or expired.');
    }
  }

  async getMe(userId: string): Promise<PublicUserDto> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('User not found.');
    }
    return this.toPublicUser(user);
  }

  private async buildSessionResponse(user: User): Promise<AuthSessionResponse> {
    const publicUser = this.toPublicUser(user);
    const accessPayload = {
      id: user.id,
      sub: user.id,
      email: user.email,
      username: user.username,
      name: user.name,
      role: user.role,
      avatar_url: user.avatar_url,
    };

    const secret = this.getJwtSecret();
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(accessPayload, {
        secret,
        expiresIn: ACCESS_EXPIRES_IN,
      }),
      this.jwtService.signAsync(
        { sub: user.id, tokenType: 'refresh' },
        { secret, expiresIn: REFRESH_EXPIRES_IN },
      ),
    ]);

    return {
      success: true,
      access_token: accessToken,
      refresh_token: refreshToken,
      session_lifetime_minutes: 15,
      user: publicUser,
    };
  }

  toPublicUser(user: User): PublicUserDto {
    return {
      id: user.id,
      name: user.name,
      username: user.username,
      email: user.email,
      avatar_url: user.avatar_url,
      github_url: user.github_url,
      portfolio_url: user.portfolio_url,
      bio: user.bio,
      role: user.role,
      created_at: user.created_at,
    };
  }
}
