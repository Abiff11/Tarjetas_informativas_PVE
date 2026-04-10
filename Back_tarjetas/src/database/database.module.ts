// I am leaving DatabaseModule as a thin placeholder because the runtime TypeORM connection
// now lives in AppModule, while the CLI still uses data-source.ts and the shared config factory.
import { Module } from '@nestjs/common';

@Module({})
export class DatabaseModule {}
