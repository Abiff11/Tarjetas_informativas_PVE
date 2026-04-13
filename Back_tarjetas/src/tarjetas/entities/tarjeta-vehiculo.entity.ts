// This entity keeps each vehicle as an ordered child record so one card can persist multiple vehicles without mixing conductor and owner data.
import {
  Check,
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { TarjetaInformativa } from './tarjeta-informativa.entity';

@Entity({ name: 'tarjeta_vehiculos' })
@Index('idx_tarjeta_vehiculos_tarjeta_id', ['tarjetaId'])
@Index('idx_tarjeta_vehiculos_placas', ['placas'])
@Index('idx_tarjeta_vehiculos_numero_serie', ['numeroSerie'])
@Index('idx_tarjeta_vehiculos_conductor_nombre', ['conductorNombre'])
@Index('idx_tarjeta_vehiculos_propietario_nombre', ['propietarioNombre'])
@Unique('uq_tarjeta_vehiculo_numero', ['tarjetaId', 'numeroVehiculo'])
@Unique('uq_tarjeta_vehiculo_numero_serie', ['tarjetaId', 'numeroSerie'])
@Check('chk_tarjeta_vehiculos_numero_vehiculo', '"numero_vehiculo" > 0')
@Check('chk_tarjeta_vehiculos_modelo', '"modelo" >= 1900 AND "modelo" <= 2100')
@Check(
  'chk_tarjeta_vehiculos_conductor_edad',
  '"conductor_edad" >= 0 AND "conductor_edad" <= 120',
)
@Check(
  'chk_tarjeta_vehiculos_propietario_edad',
  '"propietario_edad" >= 0 AND "propietario_edad" <= 120',
)
@Check('chk_tarjeta_vehiculos_estimado_danos', '"estimado_danos" >= 0')
export class TarjetaVehiculo {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tarjeta_id', type: 'uuid' })
  tarjetaId: string;

  @Column({ name: 'numero_vehiculo', type: 'integer' })
  numeroVehiculo: number;

  @Column({ name: 'clase_vehiculo', type: 'varchar', length: 100 })
  claseVehiculo: string;

  @Column({ type: 'varchar', length: 100 })
  marca: string;

  @Column({ type: 'varchar', length: 100 })
  tipo: string;

  @Column({ type: 'text' })
  color: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  placas: string | null;

  @Column({
    name: 'estado_placas',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  estadoPlacas: string | null;

  @Column({ type: 'smallint', nullable: true })
  modelo: number | null;

  @Column({
    name: 'numero_serie',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  numeroSerie: string | null;

  @Column({
    name: 'conductor_nombre',
    type: 'varchar',
    length: 200,
    nullable: true,
  })
  conductorNombre: string | null;

  @Column({ name: 'conductor_edad', type: 'smallint', nullable: true })
  conductorEdad: number | null;

  @Column({
    name: 'conductor_estado_clinico',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  estadoClinico: string | null;

  @Column({ type: 'text', nullable: true })
  danos: string | null;

  @Column({
    name: 'estimado_danos',
    type: 'numeric',
    precision: 12,
    scale: 2,
    nullable: true,
  })
  estimadoDanos: string | null;

  @Column({ type: 'varchar', length: 150, nullable: true })
  aseguradora: string | null;

  @Column({ name: 'propietario_domicilio', type: 'text', nullable: true })
  domicilio: string | null;

  @Column({
    name: 'propietario_nombre',
    type: 'varchar',
    length: 200,
    nullable: true,
  })
  propietarioNombre: string | null;

  @Column({ name: 'propietario_edad', type: 'smallint', nullable: true })
  propietarioEdad: number | null;

  @Column({ type: 'text', nullable: true })
  causalidad: string | null;

  @Column({ name: 'conductor_sexo', type: 'varchar', length: 50, nullable: true })
  conductorSexo: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  servicio: string | null;

  @Column({ name: 'sitio_razon_social', type: 'varchar', length: 255, nullable: true })
  sitioRazonSocial: string | null;

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamptz',
    default: () => 'CURRENT_TIMESTAMP',
  })
  createdAt: Date;

  @UpdateDateColumn({
    name: 'updated_at',
    type: 'timestamptz',
    default: () => 'CURRENT_TIMESTAMP',
  })
  updatedAt: Date;

  @DeleteDateColumn({
    name: 'deleted_at',
    type: 'timestamptz',
    nullable: true,
  })
  deletedAt: Date | null;

  @ManyToOne(() => TarjetaInformativa, (tarjeta) => tarjeta.vehiculos, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'tarjeta_id' })
  tarjeta: TarjetaInformativa;
}
