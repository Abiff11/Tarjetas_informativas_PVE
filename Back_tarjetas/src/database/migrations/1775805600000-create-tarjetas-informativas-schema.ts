// This migration encodes the approved Bloque 1 schema directly in PostgreSQL so constraints and audit behavior do not depend on later application layers.
import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTarjetasInformativasSchema1775805600000
  implements MigrationInterface
{
  name = 'CreateTarjetasInformativasSchema1775805600000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS pgcrypto`);

    await queryRunner.query(`
      CREATE TABLE "tarjetas_informativas" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "sector" character varying(150) NOT NULL,
        "fecha" date NOT NULL,
        "hora_inicio" time NOT NULL,
        "hora_termino" time,
        "nomenclatura" character varying(255) NOT NULL,
        "lugar" text NOT NULL,
        "primer_respondiente_grado" character varying(50),
        "primer_respondiente_nombre" character varying(200) NOT NULL,
        "primer_respondiente_acompanantes_cantidad" integer,
        "primer_respondiente_unidad" character varying(50),
        "causalidad" text NOT NULL,
        "resultados" text,
        "elabora_grado" character varying(50),
        "elabora_nombre" character varying(200) NOT NULL,
        "elabora_adscripcion" character varying(255),
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "deleted_at" TIMESTAMPTZ,
        CONSTRAINT "PK_tarjetas_informativas_id" PRIMARY KEY ("id"),
        CONSTRAINT "chk_tarjetas_informativas_primer_respondiente_acompanantes_cantidad"
          CHECK ("primer_respondiente_acompanantes_cantidad" >= 0)
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "tarjeta_vehiculos" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "tarjeta_id" uuid NOT NULL,
        "numero_vehiculo" integer NOT NULL,
        "clase_vehiculo" character varying(100) NOT NULL,
        "marca" character varying(100) NOT NULL,
        "tipo" character varying(100) NOT NULL,
        "color" text NOT NULL,
        "placas" character varying(20),
        "estado_placas" character varying(100),
        "modelo" smallint,
        "numero_serie" character varying(100),
        "conductor_nombre" character varying(200),
        "conductor_edad" smallint,
        "conductor_estado_clinico" character varying(100),
        "danos" text,
        "estimado_danos" numeric(12,2),
        "aseguradora" character varying(150),
        "propietario_domicilio" text,
        "propietario_nombre" character varying(200),
        "propietario_edad" smallint,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "deleted_at" TIMESTAMPTZ,
        CONSTRAINT "PK_tarjeta_vehiculos_id" PRIMARY KEY ("id"),
        CONSTRAINT "uq_tarjeta_vehiculo_numero" UNIQUE ("tarjeta_id", "numero_vehiculo"),
        CONSTRAINT "uq_tarjeta_vehiculo_numero_serie" UNIQUE ("tarjeta_id", "numero_serie"),
        CONSTRAINT "chk_tarjeta_vehiculos_numero_vehiculo" CHECK ("numero_vehiculo" > 0),
        CONSTRAINT "chk_tarjeta_vehiculos_modelo" CHECK ("modelo" >= 1900 AND "modelo" <= 2100),
        CONSTRAINT "chk_tarjeta_vehiculos_conductor_edad" CHECK ("conductor_edad" >= 0 AND "conductor_edad" <= 120),
        CONSTRAINT "chk_tarjeta_vehiculos_propietario_edad" CHECK ("propietario_edad" >= 0 AND "propietario_edad" <= 120),
        CONSTRAINT "chk_tarjeta_vehiculos_estimado_danos" CHECK ("estimado_danos" >= 0),
        CONSTRAINT "FK_tarjeta_vehiculos_tarjeta_id"
          FOREIGN KEY ("tarjeta_id") REFERENCES "tarjetas_informativas"("id") ON DELETE CASCADE
      )
    `);

    await queryRunner.query(
      `CREATE INDEX "idx_tarjetas_informativas_fecha" ON "tarjetas_informativas" ("fecha")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_tarjetas_informativas_sector" ON "tarjetas_informativas" ("sector")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_tarjetas_informativas_nomenclatura" ON "tarjetas_informativas" ("nomenclatura")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_tarjeta_vehiculos_tarjeta_id" ON "tarjeta_vehiculos" ("tarjeta_id")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_tarjeta_vehiculos_placas" ON "tarjeta_vehiculos" ("placas")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_tarjeta_vehiculos_numero_serie" ON "tarjeta_vehiculos" ("numero_serie")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_tarjeta_vehiculos_conductor_nombre" ON "tarjeta_vehiculos" ("conductor_nombre")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_tarjeta_vehiculos_propietario_nombre" ON "tarjeta_vehiculos" ("propietario_nombre")`,
    );

    await queryRunner.query(`
      CREATE OR REPLACE FUNCTION set_updated_at()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = NOW();
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql
    `);

    await queryRunner.query(`
      CREATE TRIGGER trg_tarjetas_informativas_updated_at
      BEFORE UPDATE ON "tarjetas_informativas"
      FOR EACH ROW
      EXECUTE FUNCTION set_updated_at()
    `);

    await queryRunner.query(`
      CREATE TRIGGER trg_tarjeta_vehiculos_updated_at
      BEFORE UPDATE ON "tarjeta_vehiculos"
      FOR EACH ROW
      EXECUTE FUNCTION set_updated_at()
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP TRIGGER IF EXISTS trg_tarjeta_vehiculos_updated_at ON "tarjeta_vehiculos"`,
    );
    await queryRunner.query(
      `DROP TRIGGER IF EXISTS trg_tarjetas_informativas_updated_at ON "tarjetas_informativas"`,
    );
    await queryRunner.query(`DROP FUNCTION IF EXISTS set_updated_at()`);
    await queryRunner.query(
      `DROP INDEX IF EXISTS "idx_tarjeta_vehiculos_propietario_nombre"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "idx_tarjeta_vehiculos_conductor_nombre"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "idx_tarjeta_vehiculos_numero_serie"`,
    );
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_tarjeta_vehiculos_placas"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_tarjeta_vehiculos_tarjeta_id"`);
    await queryRunner.query(
      `DROP INDEX IF EXISTS "idx_tarjetas_informativas_nomenclatura"`,
    );
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_tarjetas_informativas_sector"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_tarjetas_informativas_fecha"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "tarjeta_vehiculos"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "tarjetas_informativas"`);
    await queryRunner.query(`DROP EXTENSION IF EXISTS pgcrypto`);
  }
}
