// This DTO exists to document the authenticated user shape returned by auth endpoints
// without exposing internal fields such as the password hash.
import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../../users/enums/user-role.enum';

export class AuthenticatedUserResponseDto {
  @ApiProperty({
    description: 'Identificador unico del usuario autenticado.',
    example: '4af8fe0d-8e7f-4d9f-a6eb-89b9306a7af2',
  })
  id: string;

  @ApiProperty({
    description: 'Grado del usuario autenticado.',
    example: 'Oficial',
  })
  grado: string;

  @ApiProperty({
    description: 'Nombre del usuario autenticado.',
    example: 'Juan',
  })
  nombre: string;

  @ApiProperty({
    description: 'Apellido paterno del usuario autenticado.',
    example: 'Perez',
  })
  apellidoPaterno: string;

  @ApiProperty({
    description: 'Apellido materno del usuario autenticado.',
    example: 'Lopez',
  })
  apellidoMaterno: string;

  @ApiProperty({
    description: 'Nombre completo del usuario autenticado.',
    example: 'Juan Perez Lopez',
  })
  nombreCompleto: string;

  @ApiProperty({
    description: 'Nombre de usuario con el que inicia sesion.',
    example: 'oficial.turno1',
  })
  username: string;

  @ApiProperty({
    description: 'Rol autorizado dentro del sistema.',
    enum: UserRole,
    enumName: 'UserRole',
    example: UserRole.OFICIAL,
  })
  rol: UserRole;
}
