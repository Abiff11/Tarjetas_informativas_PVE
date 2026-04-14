// This controller exposes only the two block endpoints and keeps validation and guards
// close to each route so the auth flow is explicit and easy to trace.
import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Request } from 'express';
import { UserRole } from '../users/enums/user-role.enum';
import {
  AuthenticatedUserResponse,
  AuthService,
  LoginResponse,
} from './auth.service';
import { Roles } from './decorators/roles.decorator';
import { AuthenticatedUserResponseDto } from './dto/authenticated-user-response.dto';
import { LoginDto } from './dto/login.dto';
import { LoginResponseDto } from './dto/login-response.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { AuthenticatedRequestUser } from './strategies/jwt.strategy';

type AuthenticatedHttpRequest = Request & {
  user: AuthenticatedRequestUser;
};

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ApiOperation({
    summary: 'Inicia sesion con username y password',
    description:
      'Valida las credenciales contra la tabla users y devuelve un JWT de acceso.',
  })
  @ApiBody({ type: LoginDto })
  @ApiOkResponse({
    description: 'Autenticacion exitosa.',
    type: LoginResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'Las credenciales no corresponden a un usuario activo valido.',
  })
  login(
    @Body(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    )
    loginDto: LoginDto,
  ): Promise<LoginResponse> {
    return this.authService.login(loginDto);
  }

  @Get('me')
  @ApiOperation({
    summary: 'Obtiene el usuario autenticado actual',
    description:
      'Lee el Bearer token, valida el JWT y devuelve el perfil minimo del usuario autenticado.',
  })
  @ApiBearerAuth('jwt-auth')
  @ApiOkResponse({
    description: 'Usuario autenticado resuelto correctamente.',
    type: AuthenticatedUserResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'No se envio token o el JWT no es valido.',
  })
  @ApiForbiddenResponse({
    description: 'El usuario autenticado no tiene un rol permitido para esta ruta.',
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(
    UserRole.OFICIAL,
    UserRole.SUP_PERITOS,
    UserRole.SUPERVISION,
    UserRole.DIRECTOR_GENERAL,
  )
  getMe(
    @Req() request: AuthenticatedHttpRequest,
  ): Promise<AuthenticatedUserResponse> {
    return this.authService.getAuthenticatedUser(request.user.id);
  }
}
