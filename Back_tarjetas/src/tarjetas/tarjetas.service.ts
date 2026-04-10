import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, IsNull, QueryFailedError, Repository } from 'typeorm';
import { CreateTarjetaDto } from './dto/create-tarjeta.dto';
import { CreateVehiculoDto } from './dto/create-vehiculo.dto';
import { QueryTarjetasDto } from './dto/query-tarjetas.dto';
import { mapTarjetaToRealtimePayload } from './dto/tarjeta-realtime-payload.dto';
import { UpdateTarjetaDto } from './dto/update-tarjeta.dto';
import { TarjetaInformativa } from './entities/tarjeta-informativa.entity';
import { TarjetaVehiculo } from './entities/tarjeta-vehiculo.entity';
import { TarjetasGateway } from './tarjetas.gateway';

@Injectable()
export class TarjetasService {
  constructor(
    @InjectRepository(TarjetaInformativa)
    private readonly tarjetaRepository: Repository<TarjetaInformativa>,
    @InjectRepository(TarjetaVehiculo)
    private readonly vehiculoRepository: Repository<TarjetaVehiculo>,
    private readonly tarjetasGateway: TarjetasGateway,
  ) {}

  async create(createTarjetaDto: CreateTarjetaDto): Promise<TarjetaInformativa> {
    this.validateVehiculosPayload(createTarjetaDto.vehiculos);

    try {
      const tarjeta = await this.tarjetaRepository.manager.transaction(
        async (manager) => {
          const tarjetaRepository = manager.getRepository(TarjetaInformativa);
          const vehiculoRepository = manager.getRepository(TarjetaVehiculo);
          const { vehiculos, ...tarjetaData } = createTarjetaDto;

          const tarjeta = tarjetaRepository.create(tarjetaData);
          const savedTarjeta = await tarjetaRepository.save(tarjeta);
          const vehiculosToSave = this.buildVehiculoEntities(
            vehiculos,
            savedTarjeta.id,
            vehiculoRepository,
          );

          await vehiculoRepository.save(vehiculosToSave);

          return this.findActiveTarjetaOrFail(savedTarjeta.id, manager);
        },
      );

      this.tarjetasGateway.emitTarjetaCreated(
        mapTarjetaToRealtimePayload(tarjeta),
      );

      return tarjeta;
    } catch (error) {
      this.handlePersistenceError(error);
      throw error;
    }
  }

  async findAll(query: QueryTarjetasDto) {
    const { page = 1, limit = 10 } = query;
    const skip = (page - 1) * limit;

    const queryBuilder = this.tarjetaRepository
      .createQueryBuilder('tarjeta')
      .leftJoinAndSelect(
        'tarjeta.vehiculos',
        'vehiculos',
        'vehiculos.deletedAt IS NULL',
      )
      .where('tarjeta.deletedAt IS NULL')
      .orderBy('tarjeta.createdAt', 'DESC')
      .addOrderBy('vehiculos.numeroVehiculo', 'ASC')
      .skip(skip)
      .take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string): Promise<TarjetaInformativa> {
    return this.findActiveTarjetaOrFail(id);
  }

  async update(
    id: string,
    updateTarjetaDto: UpdateTarjetaDto,
  ): Promise<TarjetaInformativa> {
    if (updateTarjetaDto.vehiculos) {
      this.validateVehiculosPayload(updateTarjetaDto.vehiculos);
    }

    try {
      const tarjeta = await this.tarjetaRepository.manager.transaction(
        async (manager) => {
          const tarjetaRepository = manager.getRepository(TarjetaInformativa);
          const vehiculoRepository = manager.getRepository(TarjetaVehiculo);
          const tarjeta = await this.findActiveTarjetaOrFail(id, manager);
          const { vehiculos, ...updateData } = updateTarjetaDto;

          Object.assign(tarjeta, updateData);
          await tarjetaRepository.save(tarjeta);

          if (vehiculos) {
            await this.syncVehiculos(id, vehiculos, vehiculoRepository);
          }

          return this.findActiveTarjetaOrFail(id, manager);
        },
      );

      this.tarjetasGateway.emitTarjetaUpdated(
        mapTarjetaToRealtimePayload(tarjeta),
      );

      return tarjeta;
    } catch (error) {
      this.handlePersistenceError(error);
      throw error;
    }
  }

  async softDelete(id: string): Promise<{ message: string }> {
    return this.tarjetaRepository.manager.transaction(async (manager) => {
      const tarjetaRepository = manager.getRepository(TarjetaInformativa);
      const vehiculoRepository = manager.getRepository(TarjetaVehiculo);
      const tarjeta = await this.findActiveTarjetaOrFail(id, manager);
      const vehiculos = await vehiculoRepository.find({
        where: {
          tarjetaId: id,
          deletedAt: IsNull(),
        },
      });

      if (vehiculos.length > 0) {
        await vehiculoRepository.softRemove(vehiculos);
      }

      await tarjetaRepository.softRemove(tarjeta);

      return { message: `Tarjeta con ID ${id} eliminada logicamente` };
    });
  }

  private async findActiveTarjetaOrFail(
    id: string,
    manager?: EntityManager,
  ): Promise<TarjetaInformativa> {
    const tarjetaRepository =
      manager?.getRepository(TarjetaInformativa) ?? this.tarjetaRepository;
    const tarjeta = await tarjetaRepository
      .createQueryBuilder('tarjeta')
      .leftJoinAndSelect(
        'tarjeta.vehiculos',
        'vehiculos',
        'vehiculos.deletedAt IS NULL',
      )
      .where('tarjeta.id = :id', { id })
      .andWhere('tarjeta.deletedAt IS NULL')
      .orderBy('vehiculos.numeroVehiculo', 'ASC')
      .getOne();

    if (!tarjeta) {
      throw new NotFoundException(`Tarjeta con ID ${id} no encontrada`);
    }

    return tarjeta;
  }

  private buildVehiculoEntities(
    vehiculos: CreateVehiculoDto[],
    tarjetaId: string,
    vehiculoRepository: Repository<TarjetaVehiculo>,
  ): TarjetaVehiculo[] {
    return vehiculos.map((vehiculo) =>
      vehiculoRepository.create({
        ...vehiculo,
        tarjetaId,
      }),
    );
  }

  private async syncVehiculos(
    tarjetaId: string,
    vehiculos: CreateVehiculoDto[],
    vehiculoRepository: Repository<TarjetaVehiculo>,
  ): Promise<void> {
    const existingVehiculos = await vehiculoRepository.find({
      where: {
        tarjetaId,
        deletedAt: IsNull(),
      },
    });
    const existingVehiculosByNumero = new Map(
      existingVehiculos.map((vehiculo) => [vehiculo.numeroVehiculo, vehiculo]),
    );
    const incomingNumbers = new Set(
      vehiculos.map((vehiculo) => vehiculo.numeroVehiculo),
    );
    const vehiculosToSoftDelete = existingVehiculos.filter(
      (vehiculo) => !incomingNumbers.has(vehiculo.numeroVehiculo),
    );

    if (vehiculosToSoftDelete.length > 0) {
      await vehiculoRepository.softRemove(vehiculosToSoftDelete);
    }

    const vehiculosToSave = vehiculos.map((vehiculo) => {
      const existingVehiculo = existingVehiculosByNumero.get(
        vehiculo.numeroVehiculo,
      );

      if (existingVehiculo) {
        return vehiculoRepository.create({
          ...existingVehiculo,
          ...vehiculo,
          tarjetaId,
        });
      }

      return vehiculoRepository.create({
        ...vehiculo,
        tarjetaId,
      });
    });

    await vehiculoRepository.save(vehiculosToSave);
  }

  private validateVehiculosPayload(vehiculos: CreateVehiculoDto[]): void {
    const numerosVehiculo = new Set<number>();
    const series = new Set<string>();

    for (const vehiculo of vehiculos) {
      if (numerosVehiculo.has(vehiculo.numeroVehiculo)) {
        throw new BadRequestException(
          'El payload contiene numeros de vehiculo duplicados.',
        );
      }

      numerosVehiculo.add(vehiculo.numeroVehiculo);

      if (!vehiculo.numeroSerie) {
        continue;
      }

      if (series.has(vehiculo.numeroSerie)) {
        throw new BadRequestException(
          'El payload contiene numeros de serie duplicados.',
        );
      }

      series.add(vehiculo.numeroSerie);
    }
  }

  private handlePersistenceError(error: unknown): never | void {
    if (!(error instanceof QueryFailedError)) {
      return;
    }

    const driverError = error.driverError as { code?: string } | undefined;

    if (driverError?.code === '23505') {
      throw new BadRequestException(
        'La tarjeta contiene valores duplicados que violan restricciones unicas.',
      );
    }

    if (driverError?.code === '23514' || driverError?.code === '22P02') {
      throw new BadRequestException(
        'La tarjeta contiene valores que no cumplen con el formato o las restricciones del modelo.',
      );
    }
  }
}
