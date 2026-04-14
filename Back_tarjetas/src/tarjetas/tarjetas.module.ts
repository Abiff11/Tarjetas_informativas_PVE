// This module groups the Bloque 1 persistence entities so later REST or websocket layers can depend on a stable domain boundary.
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { TarjetaInformativa } from './entities/tarjeta-informativa.entity';
import { TarjetaVehiculo } from './entities/tarjeta-vehiculo.entity';
import { TarjetasController } from './tarjetas.controller';
import { TarjetasGeocodingService } from './tarjetas-geocoding.service';
import { TarjetasGateway } from './tarjetas.gateway';
import { TarjetasService } from './tarjetas.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([TarjetaInformativa, TarjetaVehiculo]),
    AuthModule,
  ],
  controllers: [TarjetasController],
  providers: [TarjetasService, TarjetasGateway, TarjetasGeocodingService],
  exports: [TarjetasService],
})
export class TarjetasModule {}
