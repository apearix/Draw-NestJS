import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import {
  AuthenticatedUser,
  RequestWithUser,
} from '../decorators/current-user.decorator';

export function extractTokenFromRequest(request: Request): string | undefined {
  const authHeader = request.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token && token !== 'undefined' && token !== 'null') {
      return token;
    }
  }

  const cookieHeader = request.headers.cookie;
  if (cookieHeader) {
    for (const part of cookieHeader.split(';')) {
      const [rawName, ...rest] = part.trim().split('=');
      if (rawName === 'access_token' || rawName === 'token') {
        const val = decodeURIComponent(rest.join('='));
        if (val && val !== 'undefined' && val !== 'null') {
          return val;
        }
      }
    }
  }

  return undefined;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const token = extractTokenFromRequest(request);
    if (!token) {
      throw new UnauthorizedException('Authentication token is required.');
    }

    try {
      const secret = this.configService.get<string>('JWT_SECRET');
      const payload = await this.jwtService.verifyAsync<AuthenticatedUser>(
        token,
        { secret },
      );
      request.user = {
        ...payload,
        id: payload.id || payload.sub,
        sub: payload.sub || payload.id,
      };
      return true;
    } catch {
      throw new UnauthorizedException('Invalid or expired authentication token.');
    }
  }
}
