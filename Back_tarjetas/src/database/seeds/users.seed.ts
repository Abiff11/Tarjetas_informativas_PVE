import 'dotenv/config';
import { hash } from 'bcrypt';
import appDataSource from '../data-source';
import { UserRole } from '../../users/enums/user-role.enum';
import { User } from '../../users/entities/user.entity';

type SeedUserInput = {
  nombreCompleto: string;
  username: string;
  password: string;
  rol: UserRole;
};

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
      nombreCompleto: getOptionalEnvVar(
        'SEED_OFICIAL_1_NOMBRE_COMPLETO',
        'Ana Lucia Salgado Romero',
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
      nombreCompleto: getOptionalEnvVar(
        'SEED_OFICIAL_2_NOMBRE_COMPLETO',
        'Jose Manuel Cardenas Vega',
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
      nombreCompleto: getOptionalEnvVar(
        'SEED_OFICIAL_3_NOMBRE_COMPLETO',
        'Ricardo Ivan Mejia Torres',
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
      nombreCompleto: getOptionalEnvVar(
        'SEED_CONSULTA_1_NOMBRE_COMPLETO',
        'Mariana Fernanda Ruiz Lopez',
      ),
      username: getOptionalEnvVar(
        'SEED_CONSULTA_1_USERNAME',
        'consulta.mariana.ruiz',
      ),
      password: getRequiredEnvVar(
        'SEED_CONSULTA_1_PASSWORD',
        'SEED_CONSULTA_PASSWORD',
        'SEED_DEFAULT_PASSWORD',
      ),
      rol: UserRole.CONSULTA,
    },
    {
      nombreCompleto: getOptionalEnvVar(
        'SEED_SUPERVISION_NOMBRE_COMPLETO',
        'Claudia Patricia Herrera Soto',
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
      nombreCompleto: getOptionalEnvVar(
        'SEED_DIRECTOR_NOMBRE_COMPLETO',
        'Alejandro Martin Ponce Valdes',
      ),
      username: getOptionalEnvVar(
        'SEED_DIRECTOR_USERNAME',
        'director.alejandro.ponce',
      ),
      password: getRequiredEnvVar(
        'SEED_DIRECTOR_PASSWORD',
        'SEED_DEFAULT_PASSWORD',
      ),
      rol: UserRole.DIRECTOR,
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
          nombreCompleto: seedUser.nombreCompleto,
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
