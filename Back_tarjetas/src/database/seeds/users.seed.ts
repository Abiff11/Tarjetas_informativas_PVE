import 'dotenv/config';
import { hash } from 'bcrypt';
import appDataSource from '../data-source';
import { UserRole } from '../../users/enums/user-role.enum';
import { User } from '../../users/entities/user.entity';

type SeedUserInput = {
  grado: string;
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  username: string;
  password: string;
  rol: UserRole;
};

// Official police hierarchy for Oaxaca institutions, based on the
// Ley del Sistema Estatal de Seguridad Publica de Oaxaca, arts. 92-93.
const OAXACA_POLICE_RANKS = Object.freeze({
  ESCALA_BASICA: ['Policia', 'Policia Tercero', 'Policia Segundo', 'Policia Primero'],
  OFICIALES: ['Suboficial', 'Oficial', 'Subinspector'],
  INSPECTORES: ['Inspector', 'Inspector Jefe', 'Inspector General'],
  COMISARIOS: ['Comisario', 'Comisario Jefe', 'Comisario General'],
});

function buildNombreCompleto(seedUser: SeedUserInput): string {
  return [
    seedUser.nombre.trim(),
    seedUser.apellidoPaterno.trim(),
    seedUser.apellidoMaterno.trim(),
  ]
    .filter(Boolean)
    .join(' ');
}

function getRequiredEnvVar(name: string, ...fallbackNames: string[]): string {
  const value = process.env[name]?.trim();

  if (value) {
    return value;
  }

  const fallbackValue = fallbackNames
    .map((fallbackName) => process.env[fallbackName]?.trim())
    .find((currentValue) => Boolean(currentValue));

  if (fallbackValue) {
    return fallbackValue;
  }

  const expectedVars = [name, ...fallbackNames]
    .map((envVarName) => `"${envVarName}"`)
    .join(' or ');

  throw new Error(
    `Missing required environment variable ${expectedVars} for user seed.`,
  );
}

function getOptionalEnvVar(
  name: string,
  defaultValue: string,
  ...fallbackNames: string[]
): string {
  const value = process.env[name]?.trim();

  if (value) {
    return value;
  }

  const fallbackValue = fallbackNames
    .map((fallbackName) => process.env[fallbackName]?.trim())
    .find((currentValue) => Boolean(currentValue));

  return fallbackValue || defaultValue;
}

function buildSeedUsers(): SeedUserInput[] {
  return [
    {
      grado: getOptionalEnvVar(
        'SEED_OFICIAL_1_GRADO',
        OAXACA_POLICE_RANKS.ESCALA_BASICA[3],
      ),
      nombre: getOptionalEnvVar('SEED_OFICIAL_1_NOMBRE', 'Ana Lucia'),
      apellidoPaterno: getOptionalEnvVar(
        'SEED_OFICIAL_1_APELLIDO_PATERNO',
        'Salgado',
      ),
      apellidoMaterno: getOptionalEnvVar(
        'SEED_OFICIAL_1_APELLIDO_MATERNO',
        'Romero',
      ),
      username: getOptionalEnvVar(
        'SEED_OFICIAL_1_USERNAME',
        'oficial.ana.salgado',
      ),
      password: getRequiredEnvVar(
        'SEED_OFICIAL_1_PASSWORD',
        'SEED_OFICIAL_PASSWORD',
        'SEED_DEFAULT_PASSWORD',
      ),
      rol: UserRole.OFICIAL,
    },
    {
      grado: getOptionalEnvVar(
        'SEED_OFICIAL_2_GRADO',
        OAXACA_POLICE_RANKS.ESCALA_BASICA[2],
      ),
      nombre: getOptionalEnvVar('SEED_OFICIAL_2_NOMBRE', 'Jose Manuel'),
      apellidoPaterno: getOptionalEnvVar(
        'SEED_OFICIAL_2_APELLIDO_PATERNO',
        'Cardenas',
      ),
      apellidoMaterno: getOptionalEnvVar(
        'SEED_OFICIAL_2_APELLIDO_MATERNO',
        'Vega',
      ),
      username: getOptionalEnvVar(
        'SEED_OFICIAL_2_USERNAME',
        'oficial.jose.cardenas',
      ),
      password: getRequiredEnvVar(
        'SEED_OFICIAL_2_PASSWORD',
        'SEED_DEFAULT_PASSWORD',
      ),
      rol: UserRole.OFICIAL,
    },
    {
      grado: getOptionalEnvVar(
        'SEED_OFICIAL_3_GRADO',
        OAXACA_POLICE_RANKS.ESCALA_BASICA[1],
      ),
      nombre: getOptionalEnvVar('SEED_OFICIAL_3_NOMBRE', 'Ricardo Ivan'),
      apellidoPaterno: getOptionalEnvVar(
        'SEED_OFICIAL_3_APELLIDO_PATERNO',
        'Mejia',
      ),
      apellidoMaterno: getOptionalEnvVar(
        'SEED_OFICIAL_3_APELLIDO_MATERNO',
        'Torres',
      ),
      username: getOptionalEnvVar(
        'SEED_OFICIAL_3_USERNAME',
        'oficial.ricardo.mejia',
      ),
      password: getRequiredEnvVar(
        'SEED_OFICIAL_3_PASSWORD',
        'SEED_DEFAULT_PASSWORD',
      ),
      rol: UserRole.OFICIAL,
    },
    {
      grado: getOptionalEnvVar(
        'SEED_SUP_PERITOS_1_GRADO',
        OAXACA_POLICE_RANKS.ESCALA_BASICA[0],
      ),
      nombre: getOptionalEnvVar('SEED_SUP_PERITOS_1_NOMBRE', 'Mariana Fernanda'),
      apellidoPaterno: getOptionalEnvVar(
        'SEED_SUP_PERITOS_1_APELLIDO_PATERNO',
        'Ruiz',
      ),
      apellidoMaterno: getOptionalEnvVar(
        'SEED_SUP_PERITOS_1_APELLIDO_MATERNO',
        'Lopez',
      ),
      username: getOptionalEnvVar(
        'SEED_SUP_PERITOS_1_USERNAME',
        'sup_peritos.mariana.ruiz',
      ),
      password: getRequiredEnvVar(
        'SEED_SUP_PERITOS_1_PASSWORD',
        'SEED_SUP_PERITOS_PASSWORD',
        'SEED_DEFAULT_PASSWORD',
      ),
      rol: UserRole.SUP_PERITOS,

    },
    {
      grado: getOptionalEnvVar(
        'SEED_SUPERVISION_GRADO',
        OAXACA_POLICE_RANKS.INSPECTORES[0],
      ),
      nombre: getOptionalEnvVar('SEED_SUPERVISION_NOMBRE', 'Claudia Patricia'),
      apellidoPaterno: getOptionalEnvVar(
        'SEED_SUPERVISION_APELLIDO_PATERNO',
        'Herrera',
      ),
      apellidoMaterno: getOptionalEnvVar(
        'SEED_SUPERVISION_APELLIDO_MATERNO',
        'Soto',
      ),
      username: getOptionalEnvVar(
        'SEED_SUPERVISION_USERNAME',
        'supervision.claudia.herrera',
      ),
      password: getRequiredEnvVar(
        'SEED_SUPERVISION_PASSWORD',
        'SEED_DEFAULT_PASSWORD',
      ),
      rol: UserRole.SUPERVISION,
    },
    {
      grado: getOptionalEnvVar(
        'SEED_DIRECTOR_GENERAL_GRADO',
        OAXACA_POLICE_RANKS.COMISARIOS[2],
      ),
      nombre: getOptionalEnvVar('SEED_DIRECTOR_GENERAL_NOMBRE', 'Alejandro Martin'),
      apellidoPaterno: getOptionalEnvVar(
        'SEED_DIRECTOR_GENERAL_APELLIDO_PATERNO',
        'Ponce',
      ),
      apellidoMaterno: getOptionalEnvVar(
        'SEED_DIRECTOR_GENERAL_APELLIDO_MATERNO',
        'Valdes',
      ),
      username: getOptionalEnvVar(
        'SEED_DIRECTOR_GENERAL_USERNAME',
        'director_general.alejandro.ponce',
      ),
      password: getRequiredEnvVar(
        'SEED_DIRECTOR_GENERAL_PASSWORD',
        'SEED_DEFAULT_PASSWORD',
      ),
      rol: UserRole.DIRECTOR_GENERAL,

    },
  ];
}

async function run(): Promise<void> {
  const seedUsers = buildSeedUsers();

  await appDataSource.initialize();

  try {
    const userRepository = appDataSource.getRepository(User);

    for (const seedUser of seedUsers) {
      const passwordHash = await hash(seedUser.password, 10);

      await userRepository.upsert(
        {
          grado: seedUser.grado,
          nombre: seedUser.nombre,
          apellidoPaterno: seedUser.apellidoPaterno,
          apellidoMaterno: seedUser.apellidoMaterno,
          nombreCompleto: buildNombreCompleto(seedUser),
          username: seedUser.username,
          passwordHash,
          rol: seedUser.rol,
          activo: true,
        },
        ['username'],
      );
    }

    console.log(
      `User seed completed for ${seedUsers.map((user) => user.username).join(', ')}.`,
    );
  } finally {
    await appDataSource.destroy();
  }
}

run().catch((error: unknown) => {
  console.error('User seed failed.', error);
  process.exitCode = 1;
});
