import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/enums/user-role.enum';
import { CreateTarjetaDto } from './dto/create-tarjeta.dto';
import { QueryTarjetasDto } from './dto/query-tarjetas.dto';
import { ReverseGeocodeQueryDto } from './dto/reverse-geocode-query.dto';
import { UpdateTarjetaDto } from './dto/update-tarjeta.dto';
import { TarjetasGeocodingService } from './tarjetas-geocoding.service';
import { TarjetasService } from './tarjetas.service';

const requestValidationPipe = new ValidationPipe({
  whitelist: true,
  forbidNonWhitelisted: true,
  transform: true,
});

@ApiTags('tarjetas')
@Controller('tarjetas')
export class TarjetasController {
  constructor(
    private readonly tarjetasService: TarjetasService,
    private readonly tarjetasGeocodingService: TarjetasGeocodingService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.OFICIAL)
  @ApiBearerAuth('jwt-auth')
  @ApiOperation({ summary: 'Crear una nueva tarjeta informativa' })
  @ApiResponse({ status: 201, description: 'Tarjeta creada exitosamente' })
  @ApiResponse({ status: 400, description: 'Datos invalidos' })
  @ApiResponse({ status: 401, description: 'No autenticado' })
  @ApiResponse({ status: 403, description: 'Sin permisos (solo OFICIAL)' })
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body(requestValidationPipe) createTarjetaDto: CreateTarjetaDto,
  ) {
    return this.tarjetasService.create(createTarjetaDto);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(
    UserRole.OFICIAL,
    UserRole.CONSULTA,
    UserRole.SUPERVISION,
    UserRole.DIRECTOR,
  )
  @ApiBearerAuth('jwt-auth')
  @ApiOperation({ summary: 'Listar tarjetas informativas con paginacion' })
  @ApiResponse({ status: 200, description: 'Lista de tarjetas' })
  @ApiResponse({ status: 401, description: 'No autenticado' })
  @ApiResponse({ status: 403, description: 'Sin permisos' })
  async findAll(@Query(requestValidationPipe) query: QueryTarjetasDto) {
    return this.tarjetasService.findAll(query);
  }

  @Get('geocoding/reverse')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(
    UserRole.OFICIAL,
    UserRole.CONSULTA,
    UserRole.SUPERVISION,
    UserRole.DIRECTOR,
  )
  @ApiBearerAuth('jwt-auth')
  @ApiOperation({
    summary: 'Resolver direccion aproximada a partir de coordenadas',
  })
  @ApiResponse({
    status: 200,
    description: 'Direccion devuelta por el proveedor configurado',
  })
  @ApiResponse({ status: 404, description: 'No se encontro una direccion' })
  @ApiResponse({
    status: 503,
    description: 'No fue posible consultar el proveedor de geocodificacion',
  })
  async reverseGeocode(
    @Query(requestValidationPipe) query: ReverseGeocodeQueryDto,
  ) {
    return this.tarjetasGeocodingService.reverseGeocode(query.lat, query.lng);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(
    UserRole.OFICIAL,
    UserRole.CONSULTA,
    UserRole.SUPERVISION,
    UserRole.DIRECTOR,
  )
  @ApiBearerAuth('jwt-auth')
  @ApiOperation({ summary: 'Obtener una tarjeta por ID' })
  @ApiParam({ name: 'id', description: 'UUID de la tarjeta' })
  @ApiResponse({ status: 200, description: 'Tarjeta encontrada' })
  @ApiResponse({ status: 401, description: 'No autenticado' })
  @ApiResponse({ status: 403, description: 'Sin permisos' })
  @ApiResponse({ status: 404, description: 'Tarjeta no encontrada' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.tarjetasService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.OFICIAL)
  @ApiBearerAuth('jwt-auth')
  @ApiOperation({ summary: 'Actualizar una tarjeta informativa' })
  @ApiParam({ name: 'id', description: 'UUID de la tarjeta' })
  @ApiResponse({ status: 200, description: 'Tarjeta actualizada' })
  @ApiResponse({ status: 400, description: 'Datos invalidos' })
  @ApiResponse({ status: 401, description: 'No autenticado' })
  @ApiResponse({ status: 403, description: 'Sin permisos (solo OFICIAL)' })
  @ApiResponse({ status: 404, description: 'Tarjeta no encontrada' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(requestValidationPipe) updateTarjetaDto: UpdateTarjetaDto,
  ) {
    return this.tarjetasService.update(id, updateTarjetaDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.OFICIAL)
  @ApiBearerAuth('jwt-auth')
  @ApiOperation({ summary: 'Eliminar una tarjeta con borrado logico' })
  @ApiParam({ name: 'id', description: 'UUID de la tarjeta' })
  @ApiResponse({ status: 200, description: 'Tarjeta eliminada logicamente' })
  @ApiResponse({ status: 401, description: 'No autenticado' })
  @ApiResponse({ status: 403, description: 'Sin permisos (solo OFICIAL)' })
  @ApiResponse({ status: 404, description: 'Tarjeta no encontrada' })
  @HttpCode(HttpStatus.OK)
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.tarjetasService.softDelete(id);
  }
}
