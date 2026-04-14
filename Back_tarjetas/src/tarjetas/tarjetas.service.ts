import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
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
import { normalizeFlexibleTime } from './utils/time-format.util';

@Injectable()
export class TarjetasService {
  private static readonly NOMENCLATURA_SEQUENCE_WIDTH = 3;

  constructor(
    @InjectRepository(TarjetaInformativa)
    private readonly tarjetaRepository: Repository<TarjetaInformativa>,
    @InjectRepository(TarjetaVehiculo)
    private readonly vehiculoRepository: Repository<TarjetaVehiculo>,
    private readonly tarjetasGateway: TarjetasGateway,
  ) {}

  async create(
    createTarjetaDto: CreateTarjetaDto,
  ): Promise<TarjetaInformativa> {
    this.validateVehiculosPayload(createTarjetaDto.vehiculos);

    try {
      const tarjeta = await this.tarjetaRepository.manager.transaction(
        async (manager) => {
          const tarjetaRepository = manager.getRepository(TarjetaInformativa);
          const vehiculoRepository = manager.getRepository(TarjetaVehiculo);
          const { vehiculos, ...rawTarjetaData } = createTarjetaDto;
          const { nomenclatura: incomingNomenclatura, ...tarjetaData } =
            rawTarjetaData;
          void incomingNomenclatura;
          const normalizedTarjetaData = this.normalizeTarjetaTimes(tarjetaData);
          const serializedVehiculoCausalidades =
            this.serializeVehiculoCausalidades(vehiculos);
          const nomenclatura = await this.generateTarjetaIdentifier(manager);

          const tarjeta = tarjetaRepository.create({
            ...normalizedTarjetaData,
            nomenclatura,
            causalidad: serializedVehiculoCausalidades,
          });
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
    const { page = 1, limit = 10, search } = query;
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

    const normalizedSearch = search?.trim();

    if (normalizedSearch) {
      queryBuilder.andWhere(
        "tarjeta.nomenclatura ILIKE :search ESCAPE '\\'",
        {
          search: `%${this.escapeLikeValue(normalizedSearch)}%`,
        },
      );
    }

    const [data, total] = await queryBuilder.getManyAndCount();
    const normalizedData = data.map((tarjeta) =>
      this.applyVehiculoCausalidades(tarjeta),
    );

    return {
      data: normalizedData,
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
          const { vehiculos, ...rawUpdateData } = updateTarjetaDto;
          const { nomenclatura: incomingNomenclatura, ...updateData } =
            rawUpdateData;
          void incomingNomenclatura;
          const normalizedUpdateData = this.normalizeTarjetaTimes(updateData);

          Object.assign(tarjeta, normalizedUpdateData);
          await tarjetaRepository.save(tarjeta);

          if (vehiculos) {
            await this.syncVehiculos(id, vehiculos, vehiculoRepository);
            tarjeta.causalidad = this.serializeVehiculoCausalidades(vehiculos);
            await tarjetaRepository.save(tarjeta);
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

    return this.applyVehiculoCausalidades(tarjeta);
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

  private async generateTarjetaIdentifier(
    manager: EntityManager,
  ): Promise<string> {
    const currentYear = new Date().getFullYear();
    const currentYearStart = new Date(Date.UTC(currentYear, 0, 1, 0, 0, 0));
    const nextYearStart = new Date(Date.UTC(currentYear + 1, 0, 1, 0, 0, 0));
    const tarjetaTablePath =
      manager.getRepository(TarjetaInformativa).metadata.tablePath;

    // This lock serializes the yearly sequence so all officials share one global folio.
    await manager.query('SELECT pg_advisory_xact_lock($1)', [currentYear]);

    const sequenceCountResult = (await manager.query(
      `
        SELECT COUNT(*)::integer AS "yearlySequenceCount"
        FROM ${tarjetaTablePath}
        WHERE created_at >= $1
          AND created_at < $2
      `,
      [currentYearStart.toISOString(), nextYearStart.toISOString()],
    )) as Array<{ yearlySequenceCount?: string | number | null }>;
    const currentSequence = Number(
      sequenceCountResult[0]?.yearlySequenceCount ?? 0,
    );
    const nextSequence = Number.isFinite(currentSequence) ? currentSequence + 1 : 1;

    return this.formatTarjetaIdentifier(nextSequence, currentYear);
  }

  private formatTarjetaIdentifier(sequence: number, year: number): string {
    return `${String(sequence).padStart(
      TarjetasService.NOMENCLATURA_SEQUENCE_WIDTH,
      '0',
    )}/${year}`;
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

  private normalizeTarjetaTimes<
    T extends Partial<Pick<TarjetaInformativa, 'horaInicio' | 'horaTermino'>>,
  >(tarjetaData: T): T {
    const normalizedTarjetaData = { ...tarjetaData };

    if (typeof normalizedTarjetaData.horaInicio === 'string') {
      normalizedTarjetaData.horaInicio = this.normalizeTimeOrFail(
        normalizedTarjetaData.horaInicio,
        'horaInicio',
      ) as T['horaInicio'];
    }

    if (typeof normalizedTarjetaData.horaTermino === 'string') {
      normalizedTarjetaData.horaTermino = this.normalizeTimeOrFail(
        normalizedTarjetaData.horaTermino,
        'horaTermino',
      ) as T['horaTermino'];
    }

    return normalizedTarjetaData;
  }

  private normalizeTimeOrFail(
    value: string,
    fieldName: 'horaInicio' | 'horaTermino',
  ): string {
    const normalizedTime = normalizeFlexibleTime(value);

    if (!normalizedTime) {
      throw new BadRequestException(
        `El campo ${fieldName} debe contener una hora valida en formato 12h o 24h.`,
      );
    }

    return normalizedTime;
  }

  private escapeLikeValue(value: string): string {
    return value.replace(/[\\%_]/g, '\\$&');
  }

  private serializeVehiculoCausalidades(
    vehiculos: CreateVehiculoDto[],
  ): string {
    return JSON.stringify(
      vehiculos.map((vehiculo) => ({
        numeroVehiculo: vehiculo.numeroVehiculo,
        causalidad: vehiculo.causalidad.trim(),
      })),
    );
  }

  private applyVehiculoCausalidades(
    tarjeta: TarjetaInformativa,
  ): TarjetaInformativa {
    const vehiculoCausalidadesByNumero = this.parseVehiculoCausalidades(
      tarjeta.causalidad,
    );

    tarjeta.vehiculos = tarjeta.vehiculos.map((vehiculo) => ({
      ...vehiculo,
      causalidad:
        vehiculo.causalidad ?? vehiculoCausalidadesByNumero.get(vehiculo.numeroVehiculo) ?? null,
    }));

    if (vehiculoCausalidadesByNumero.size > 0) {
      tarjeta.causalidad = tarjeta.vehiculos
        .map((vehiculo) => vehiculo.causalidad?.trim())
        .filter((causalidad): causalidad is string => Boolean(causalidad))
        .join(' | ');
    }

    return tarjeta;
  }

  private parseVehiculoCausalidades(
    serializedCausalidades: string | null,
  ): Map<number, string> {
    if (!serializedCausalidades) {
      return new Map();
    }

    try {
      const parsedValue = JSON.parse(serializedCausalidades) as Array<{
        numeroVehiculo?: number;
        causalidad?: string;
      }>;

      if (!Array.isArray(parsedValue)) {
        return new Map();
      }

      return new Map(
        parsedValue
          .filter(
            (item) =>
              Number.isInteger(item.numeroVehiculo) &&
              typeof item.causalidad === 'string' &&
              item.causalidad.trim().length > 0,
          )
          .map((item) => [
            item.numeroVehiculo as number,
            item.causalidad!.trim(),
          ]),
      );
    } catch {
      return new Map();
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
