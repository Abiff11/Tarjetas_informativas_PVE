import {
  HttpException,
  HttpStatus,
  Injectable,
  InternalServerErrorException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

type NominatimReverseResponse = {
  display_name?: string;
  lat?: string;
  lon?: string;
  address?: {
    road?: string;
    pedestrian?: string;
    house_number?: string;
    neighbourhood?: string;
    suburb?: string;
    quarter?: string;
    city?: string;
    town?: string;
    village?: string;
    municipality?: string;
    county?: string;
    state?: string;
    postcode?: string;
  };
  error?: string;
};

export type ReverseGeocodeResult = {
  proveedor: 'nominatim';
  latitud: number;
  longitud: number;
  direccionCompleta: string;
  calle?: string;
  numeroExterior?: string;
  colonia?: string;
  municipio?: string;
  estado?: string;
  codigoPostal?: string;
};

@Injectable()
export class TarjetasGeocodingService {
  constructor(private readonly configService: ConfigService) {}

  async reverseGeocode(
    latitud: number,
    longitud: number,
  ): Promise<ReverseGeocodeResult> {
    const provider =
      this.configService.get<string>('GEOCODING_PROVIDER')?.trim() ||
      'nominatim';

    if (provider !== 'nominatim') {
      throw new InternalServerErrorException(
        `Proveedor de geocodificacion no soportado: ${provider}.`,
      );
    }

    return this.reverseGeocodeWithNominatim(latitud, longitud);
  }

  private async reverseGeocodeWithNominatim(
    latitud: number,
    longitud: number,
  ): Promise<ReverseGeocodeResult> {
    const baseUrl =
      this.configService
        .get<string>('GEOCODING_NOMINATIM_BASE_URL')
        ?.trim()
        .replace(/\/+$/, '') || 'https://nominatim.openstreetmap.org';
    const userAgent =
      this.configService.get<string>('GEOCODING_USER_AGENT')?.trim() ||
      'back-tarjetas/1.0';
    const timeoutMs =
      this.configService.get<number>('GEOCODING_TIMEOUT_MS') ?? 5000;
    const contactEmail =
      this.configService.get<string>('GEOCODING_CONTACT_EMAIL')?.trim() || '';
    const requestUrl = new URL('/reverse', baseUrl);

    requestUrl.searchParams.set('format', 'jsonv2');
    requestUrl.searchParams.set('lat', String(latitud));
    requestUrl.searchParams.set('lon', String(longitud));
    requestUrl.searchParams.set('addressdetails', '1');
    requestUrl.searchParams.set('accept-language', 'es-MX,es');

    if (contactEmail) {
      requestUrl.searchParams.set('email', contactEmail);
    }

    const abortController = new AbortController();
    const timeoutHandle = setTimeout(() => abortController.abort(), timeoutMs);

    try {
      const response = await fetch(requestUrl, {
        headers: {
          Accept: 'application/json',
          'User-Agent': userAgent,
        },
        signal: abortController.signal,
      });

      if (!response.ok) {
        throw new ServiceUnavailableException(
          'El proveedor de geocodificacion no respondio correctamente.',
        );
      }

      const payload =
        (await response.json()) as NominatimReverseResponse | undefined;

      if (!payload || payload.error || !payload.display_name) {
        throw new HttpException(
          'No se encontro una direccion para las coordenadas indicadas.',
          HttpStatus.NOT_FOUND,
        );
      }

      const address = payload.address ?? {};
      const calle = address.road || address.pedestrian;
      const colonia =
        address.suburb || address.neighbourhood || address.quarter;
      const municipio =
        address.city ||
        address.town ||
        address.village ||
        address.municipality ||
        address.county;

      return {
        proveedor: 'nominatim',
        latitud,
        longitud,
        direccionCompleta: payload.display_name,
        calle,
        numeroExterior: address.house_number,
        colonia,
        municipio,
        estado: address.state,
        codigoPostal: address.postcode,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      if (error instanceof Error && error.name === 'AbortError') {
        throw new ServiceUnavailableException(
          'La consulta de geocodificacion excedio el tiempo de espera configurado.',
        );
      }

      throw new ServiceUnavailableException(
        'No fue posible consultar el proveedor de geocodificacion.',
      );
    } finally {
      clearTimeout(timeoutHandle);
    }
  }
}
