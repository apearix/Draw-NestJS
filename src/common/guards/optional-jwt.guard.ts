import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import {
  AuthenticatedUser,
  RequestWithUser,
} from '../decorators/current-user.decorator';
import { extractTokenFromRequest } from './jwt-auth.guard';

/**
 * Attaches req.user when a valid JWT is provided, while still permitting anonymous access.
 */
@Injectable()
export class OptionalJwtGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const token = extractTokenFromRequest(request);
    if (!token) {
      return true;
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
    } catch {
      // Public endpoint continues cleanly without user context
    }

    return true;
  }
}
