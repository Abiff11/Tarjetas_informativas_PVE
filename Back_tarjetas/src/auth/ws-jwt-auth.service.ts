// This service centralizes socket JWT validation so gateways can reuse the same
// signing configuration and active-user checks without duplicating auth rules.
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { UserRole } from '../users/enums/user-role.enum';
import { AuthenticatedRequestUser } from './strategies/jwt.strategy';

type JwtPayload = {
  sub: string;
  username: string;
  rol: UserRole;
};

@Injectable()
export class WsJwtAuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async authenticate(
    handshakeToken: unknown,
  ): Promise<AuthenticatedRequestUser> {
    const accessToken = this.normalizeToken(handshakeToken);

    if (!accessToken) {
      throw new UnauthorizedException(
        'Token de socket no proporcionado en el handshake.',
      );
    }

    let payload: JwtPayload;

    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(accessToken);
    } catch {
      throw new UnauthorizedException(
        'Token de socket invalido o expirado.',
      );
    }

    const user = await this.usersService.findById(payload.sub);

    if (!user || !user.activo) {
      throw new UnauthorizedException('Usuario no autenticado.');
    }

    return {
      id: user.id,
      username: user.username,
      rol: user.rol,
    };
  }

  private normalizeToken(handshakeToken: unknown): string | null {
    if (typeof handshakeToken !== 'string') {
      return null;
    }

    const trimmedToken = handshakeToken.trim();

    if (!trimmedToken) {
      return null;
    }

    const bearerPrefix = 'Bearer ';

    if (trimmedToken.startsWith(bearerPrefix)) {
      const tokenWithoutPrefix = trimmedToken.slice(bearerPrefix.length).trim();

      return tokenWithoutPrefix || null;
    }

    return trimmedToken;
  }
}
