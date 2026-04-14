// This service keeps the authentication decision in one place so controllers stay thin
// and the user lookup, password check, and JWT response format remain consistent.
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare } from 'bcrypt';
import { User } from '../users/entities/user.entity';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';

export type AuthenticatedUserResponse = {
  id: string;
  grado: string;
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  nombreCompleto: string;
  username: string;
  rol: User['rol'];
};

export type LoginResponse = {
  accessToken: string;
  user: AuthenticatedUserResponse;
};

type JwtPayload = {
  sub: string;
  username: string;
  rol: User['rol'];
};

function buildNombreCompleto(user: User): string {
  const nombreCompleto = [
    user.nombre.trim(),
    user.apellidoPaterno.trim(),
    user.apellidoMaterno.trim(),
  ]
    .filter(Boolean)
    .join(' ');

  return nombreCompleto || user.nombreCompleto;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async login(loginDto: LoginDto): Promise<LoginResponse> {
    const user = await this.validateCredentials(loginDto);

    const payload: JwtPayload = {
      sub: user.id,
      username: user.username,
      rol: user.rol,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      user: this.buildAuthenticatedUserResponse(user),
    };
  }

  async getAuthenticatedUser(
    userId: string,
  ): Promise<AuthenticatedUserResponse> {
    const user = await this.usersService.findById(userId);

    if (!user || !user.activo) {
      throw new UnauthorizedException('Usuario no autenticado.');
    }

    return this.buildAuthenticatedUserResponse(user);
  }

  private async validateCredentials(loginDto: LoginDto): Promise<User> {
    const user = await this.usersService.findByUsername(loginDto.username);

    if (!user || !user.activo) {
      throw new UnauthorizedException('Credenciales invalidas.');
    }

    const passwordMatches = await compare(loginDto.password, user.passwordHash);

    if (!passwordMatches) {
      throw new UnauthorizedException('Credenciales invalidas.');
    }

    return user;
  }

  private buildAuthenticatedUserResponse(
    user: User,
  ): AuthenticatedUserResponse {
    return {
      id: user.id,
      grado: user.grado,
      nombre: user.nombre,
      apellidoPaterno: user.apellidoPaterno,
      apellidoMaterno: user.apellidoMaterno,
      nombreCompleto: buildNombreCompleto(user),
      username: user.username,
      rol: user.rol,
    };
  }
}
