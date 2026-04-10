// This module registers the JWT runtime pieces in one place because auth depends on
// UsersModule for lookups and on JwtModule/Passport for token issuance and validation.
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import type { StringValue } from 'ms';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { JwtStrategy } from './strategies/jwt.strategy';
import { WsJwtAuthService } from './ws-jwt-auth.service';

type JwtExpiresIn = number | StringValue;

function normalizeJwtExpiresIn(
  rawValue: string | number | undefined,
): JwtExpiresIn {
  if (typeof rawValue === 'number') {
    return rawValue;
  }

  if (!rawValue) {
    return '1h';
  }

  const trimmedValue = rawValue.trim();

  if (!trimmedValue) {
    return '1h';
  }

  if (/^\d+$/.test(trimmedValue)) {
    return Number.parseInt(trimmedValue, 10);
  }

  return trimmedValue as StringValue;
}

@Module({
  imports: [
    UsersModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const jwtSecret = configService.get<string>('JWT_SECRET');

        if (!jwtSecret) {
          throw new Error('Missing JWT_SECRET environment variable.');
        }

        return {
          secret: jwtSecret,
          signOptions: {
            expiresIn: normalizeJwtExpiresIn(
              configService.get<string | number>('JWT_EXPIRES_IN'),
            ),
          },
        };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    JwtStrategy,
    JwtAuthGuard,
    RolesGuard,
    WsJwtAuthService,
  ],
  exports: [AuthService, WsJwtAuthService],
})
export class AuthModule {}
