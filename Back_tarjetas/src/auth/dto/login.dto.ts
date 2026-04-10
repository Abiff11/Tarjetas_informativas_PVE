// This DTO documents and validates the login payload because the auth contract
// should stay explicit both for runtime validation and Swagger consumers.
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({
    description: 'Nombre de usuario usado para autenticacion.',
    example: 'oficial.turno1',
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  username: string;

  @ApiProperty({
    description: 'Contrasena en texto plano que se compara con bcrypt.',
    example: 'MiPasswordSegura123',
    maxLength: 128,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  password: string;
}
