import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UserRole } from '../../users/enums/user-role.enum';

type JwtPayload = {
  sub: string;
  username: string;
  rol: UserRole;
};

export type AuthenticatedRequestUser = {
  id: string;
  username: string;
  rol: UserRole;
};

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly configService: ConfigService) {
    const jwtSecret = configService.get<string>('JWT_SECRET');

    if (!jwtSecret) {
      throw new Error('Missing JWT_SECRET environment variable.');
    }

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: jwtSecret,
    });
  }

  validate(payload: JwtPayload): AuthenticatedRequestUser {
    return {
      id: payload.sub,
      username: payload.username,
      rol: payload.rol,
    };
  }
}
