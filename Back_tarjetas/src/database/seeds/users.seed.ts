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

function getRequiredEnvVar(name: string, fallbackName?: string): string {
  const value = process.env[name]?.trim();

  if (value) {
    return value;
  }

  const fallbackValue = fallbackName ? process.env[fallbackName]?.trim() : null;

  if (fallbackValue) {
    return fallbackValue;
  }

  const expectedVars = fallbackName ? `"${name}" or "${fallbackName}"` : `"${name}"`;

  throw new Error(
    `Missing required environment variable ${expectedVars} for user seed.`,
  );
}

function getOptionalEnvVar(name: string, defaultValue: string): string {
  const value = process.env[name]?.trim();

  return value || defaultValue;
}

function buildSeedUsers(): SeedUserInput[] {
  return [
    {
      nombreCompleto: getOptionalEnvVar(
        'SEED_OFICIAL_NOMBRE_COMPLETO',
        'Usuario Oficial Seed',
      ),
      username: getOptionalEnvVar('SEED_OFICIAL_USERNAME', 'oficial.seed'),
      password: getRequiredEnvVar(
        'SEED_OFICIAL_PASSWORD',
        'SEED_DEFAULT_PASSWORD',
      ),
      rol: UserRole.OFICIAL,
    },
    {
      nombreCompleto: getOptionalEnvVar(
        'SEED_CONSULTA_NOMBRE_COMPLETO',
        'Usuario Consulta Seed',
      ),
      username: getOptionalEnvVar('SEED_CONSULTA_USERNAME', 'consulta.seed'),
      password: getRequiredEnvVar(
        'SEED_CONSULTA_PASSWORD',
        'SEED_DEFAULT_PASSWORD',
      ),
      rol: UserRole.CONSULTA,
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
