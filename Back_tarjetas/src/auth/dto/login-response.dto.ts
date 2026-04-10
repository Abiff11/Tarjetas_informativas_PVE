// This DTO documents the login response so Swagger can show both the JWT and the
// minimum user profile returned after a successful authentication.
import { ApiProperty } from '@nestjs/swagger';
import { AuthenticatedUserResponseDto } from './authenticated-user-response.dto';

export class LoginResponseDto {
  @ApiProperty({
    description: 'JWT de acceso que se debe enviar como Bearer token.',
    example:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjMiLCJ1c2VybmFtZSI6Im9maWNpYWwudHVybm8xIiwicm9sIjoib2ZpY2lhbCIsImlhdCI6MTcxMDAwMDAwMCwiZXhwIjoxNzEwMDAzNjAwfQ.signature',
  })
  accessToken: string;

  @ApiProperty({
    description: 'Datos minimos del usuario autenticado.',
    type: () => AuthenticatedUserResponseDto,
  })
  user: AuthenticatedUserResponseDto;
}
