// This data source exists only for persistence tasks in Bloque 1, so migrations can run without introducing controllers or business services.
import 'dotenv/config';
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { createDatabaseOptions } from './typeorm.config';

const appDataSource = new DataSource(createDatabaseOptions());

export default appDataSource;
