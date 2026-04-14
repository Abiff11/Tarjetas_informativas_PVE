// This entity mirrors the approved Bloque 1 card header and keeps business fields limited to the official format plus technical audit columns.
import {
  Check,
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { TarjetaVehiculo } from './tarjeta-vehiculo.entity';

@Entity({ name: 'tarjetas_informativas' })
@Index('idx_tarjetas_informativas_fecha', ['fecha'])
@Index('idx_tarjetas_informativas_sector', ['sector'])
@Index('idx_tarjetas_informativas_nomenclatura', ['nomenclatura'])
@Check(
  'chk_tarjetas_informativas_primer_respondiente_acompanantes_cantidad',
  '"primer_respondiente_acompanantes_cantidad" >= 0',
)
export class TarjetaInformativa {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 150 })
  sector: string;

  @Column({ type: 'date' })
  fecha: string;

  @Column({ name: 'hora_inicio', type: 'time' })
  horaInicio: string;

  @Column({ name: 'hora_termino', type: 'time', nullable: true })
  horaTermino: string | null;

  @Column({ type: 'varchar', length: 255 })
  nomenclatura: string;

  @Column({ type: 'text' })
  lugar: string;

  @Column({ type: 'numeric', precision: 10, scale: 7, nullable: true })
  latitud: number | null;

  @Column({ type: 'numeric', precision: 10, scale: 7, nullable: true })
  longitud: number | null;

  @Column({ name: 'direccion_completa', type: 'text', nullable: true })
  direccionCompleta: string | null;

  @Column({ type: 'varchar', length: 150, nullable: true })
  calle: string | null;

  @Column({ name: 'numero_exterior', type: 'varchar', length: 30, nullable: true })
  numeroExterior: string | null;

  @Column({ type: 'varchar', length: 120, nullable: true })
  colonia: string | null;

  @Column({ type: 'varchar', length: 120, nullable: true })
  municipio: string | null;

  @Column({ type: 'varchar', length: 120, nullable: true })
  estado: string | null;

  @Column({ name: 'codigo_postal', type: 'varchar', length: 20, nullable: true })
  codigoPostal: string | null;

  @Column({ type: 'text', nullable: true })
  referencias: string | null;

  @Column({
    name: 'primer_respondiente_grado',
    type: 'varchar',
    length: 50,
    nullable: true,
  })
  primerRespondienteGrado: string | null;

  @Column({ name: 'primer_respondiente_nombre', type: 'varchar', length: 200 })
  primerRespondiente: string;

  @Column({
    name: 'primer_respondiente_acompanantes_cantidad',
    type: 'integer',
    nullable: true,
  })
  primerRespondienteAcompanantesCantidad: number | null;

  @Column({
    name: 'primer_respondiente_unidad',
    type: 'varchar',
    length: 50,
    nullable: true,
  })
  primerRespondienteUnidad: string | null;

  @Column({ type: 'text' })
  causalidad: string;

  @Column({ type: 'text', nullable: true })
  resultados: string | null;

  @Column({
    name: 'elabora_grado',
    type: 'varchar',
    length: 50,
    nullable: true,
  })
  elaboraGrado: string | null;

  @Column({ name: 'elabora_nombre', type: 'varchar', length: 200 })
  elaboraNombre: string;

  @Column({
    name: 'elabora_adscripcion',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  elaboraAdscripcion: string | null;

  @Column({ name: 'tipo_accidente', type: 'varchar', length: 100, nullable: true })
  tipoAccidente: string | null;

  @Column({ name: 'magnitud_accidente', type: 'varchar', length: 100, nullable: true })
  magnitudAccidente: string | null;

  @Column({ name: 'personas_involucradas', type: 'integer', nullable: true })
  personasInvolucradas: number | null;

  @Column({ type: 'integer', nullable: true })
  muertos: number | null;

  @Column({ type: 'integer', nullable: true })
  heridos: number | null;

  @Column({ type: 'integer', nullable: true })
  ilesos: number | null;

  @Column({ name: 'tipo_acuerdo', type: 'varchar', length: 150, nullable: true })
  tipoAcuerdo: string | null;

  @Column({ name: 'motivo_puesta_mp', type: 'text', nullable: true })
  motivoPuestaMp: string | null;

  @Column({ type: 'text', nullable: true })
  observaciones: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  turno: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  unidad: string | null;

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

  @Column({ name: 'owner_user_id', type: 'uuid' })
  ownerUserId: string;

  @OneToMany(
    () => TarjetaVehiculo,
    (tarjetaVehiculo) => tarjetaVehiculo.tarjeta,
  )
  vehiculos: TarjetaVehiculo[];

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'owner_user_id' })
  ownerUser: User;
}
