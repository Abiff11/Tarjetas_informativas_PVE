// This data source exists so the single baseline migration can be reused by the CLI without coupling persistence tasks to the Nest runtime.
import 'dotenv/config';
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { createDatabaseOptions } from './typeorm.config';

const appDataSource = new DataSource(createDatabaseOptions());

export default appDataSource;
