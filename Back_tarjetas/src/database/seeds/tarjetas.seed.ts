import 'dotenv/config';
import appDataSource from '../data-source';
import { TarjetaInformativa } from '../../tarjetas/entities/tarjeta-informativa.entity';
import { TarjetaVehiculo } from '../../tarjetas/entities/tarjeta-vehiculo.entity';
import { User } from '../../users/entities/user.entity';
import { UserRole } from '../../users/enums/user-role.enum';

type SeedVehiculoInput = {
  numeroVehiculo: number;
  claseVehiculo: string;
  marca: string;
  tipo: string;
  color: string;
  placas?: string;
  estadoPlacas?: string;
  modelo?: number;
  numeroSerie?: string;
  conductorNombre?: string;
  conductorEdad?: number;
  estadoClinico?: string;
  danos?: string;
  estimadoDanos?: string;
  aseguradora?: string;
  domicilio?: string;
  propietarioNombre?: string;
  propietarioEdad?: number;
  causalidad: string;
  conductorSexo?: string;
  servicio?: string;
  sitioRazonSocial?: string;
};

type SeedTarjetaInput = {
  ownerUserId: string;
  sector: string;
  fecha: string;
  horaInicio: string;
  horaTermino?: string;
  lugar: string;
  latitud?: number;
  longitud?: number;
  direccionCompleta?: string;
  calle?: string;
  numeroExterior?: string;
  colonia?: string;
  municipio?: string;
  estado?: string;
  codigoPostal?: string;
  referencias?: string;
  primerRespondienteGrado?: string;
  primerRespondiente: string;
  primerRespondienteAcompanantesCantidad?: number;
  primerRespondienteUnidad?: string;
  resultados?: string;
  elaboraGrado?: string;
  elaboraNombre: string;
  elaboraAdscripcion?: string;
  tipoAccidente?: string;
  magnitudAccidente?: string;
  personasInvolucradas?: number;
  muertos?: number;
  heridos?: number;
  ilesos?: number;
  tipoAcuerdo?: string;
  motivoPuestaMp?: string;
  observaciones?: string;
  turno?: string;
  unidad?: string;
  vehiculos: SeedVehiculoInput[];
};

type GeoPoint = {
  calle: string;
  colonia: string;
  codigoPostal: string;
  latitud: number;
  longitud: number;
  referencia: string;
};

type AccidentProfile = {
  damageRange: [number, number];
  fatalProbability: number;
  injuryProbability: number;
  magnitudes: string[];
  resultsTemplates: string[];
  tipoAccidente: string;
};

type SeedOfficialProfile = {
  id: string;
  nombreCompleto: string;
  grado: string;
};

const TOTAL_TARJETAS = 60;
const CITY_NAME = 'Oaxaca de Juarez';
const STATE_NAME = 'Oaxaca';
const DEFAULT_ADSCRIPTION = 'Direccion General de la Policia Vial Estatal';

const SECTORS = [
  'Plaza',
  'Foraneos valle sur',
  'Foraneos valle norte',
  'Foraneos istmo norte',
  'Foraneos istmo sur',
  'Foraneos canada',
  'Foraneos cuenca',
  'Foraneos costa oriente',
  'Foraneos costa poniente',
  'Foraneos mixteca',
];

const SHIFTS = ['Matutino', 'Vespertino', 'Nocturno'];

const GRADES = [
  'Policia Primero',
  'Policia Segundo',
  'Policia Tercero',
  'Oficial',
  'Suboficial',
  'Inspector',
];

const AGREEMENTS = [
  'Convenio en el lugar',
  'Puesta a disposicion',
  'Resguardo administrativo',
  'Pendiente de aseguradora',
  'Desistimiento de una de las partes',
  'Traslado a delegacion',
];

const MOTIVO_PUESTA_MP = [
  'Lesiones y falta de aseguramiento entre las partes.',
  'Conduccion en aparente estado de ebriedad.',
  'Danos a bienes del estado y obstruccion de la via.',
  'Negativa de una de las partes para conciliar.',
  'Presunta alteracion de documentos del vehiculo.',
];

const DRIVER_STATES = [
  'Sin lesiones',
  'Policontundido',
  'Lesionada estable',
  'Trasladado por ambulancia',
  'Atencion prehospitalaria en sitio',
  'No amerita traslado',
  'Fallecido en el lugar',
];

const VEHICLE_CLASSES = [
  'Automovil',
  'Camioneta',
  'Motocicleta',
  'Taxi',
  'Autobus',
  'Camion',
  'Bicicleta',
  'Tractocamion',
  'Mototaxi',
];

const BRANDS_BY_CLASS: Record<string, string[]> = {
  Automovil: ['Nissan', 'Volkswagen', 'Chevrolet', 'Mazda', 'Kia', 'Toyota'],
  Camioneta: ['Toyota', 'Ford', 'Chevrolet', 'Nissan', 'Mitsubishi'],
  Motocicleta: ['Honda', 'Italika', 'Yamaha', 'Suzuki'],
  Taxi: ['Nissan', 'Chevrolet', 'Hyundai', 'Volkswagen'],
  Autobus: ['Mercedes-Benz', 'Volvo', 'Scania'],
  Camion: ['Isuzu', 'Hino', 'Freightliner', 'Kenworth'],
  Bicicleta: ['Benotto', 'Trek', 'Giant'],
  Tractocamion: ['Kenworth', 'Freightliner', 'International'],
  Mototaxi: ['Bajaj', 'TVS', 'Dinamo'],
};

const VEHICLE_TYPES_BY_CLASS: Record<string, string[]> = {
  Automovil: ['Versa', 'Jetta', 'Aveo', 'Rio', 'Corolla', 'Mazda 3'],
  Camioneta: ['Hilux', 'Ranger', 'NP300', 'S10', 'L200'],
  Motocicleta: ['Cargo', 'FT150', '125Z', 'AX100'],
  Taxi: ['Sedan', 'Hatchback', 'Compacto'],
  Autobus: ['Urbano', 'Suburbano', 'Foraneo'],
  Camion: ['Rabon', 'Torton', 'Reparto'],
  Bicicleta: ['Montana', 'Ruta', 'Urbana'],
  Tractocamion: ['Quinta rueda', 'Caja seca', 'Plataforma'],
  Mototaxi: ['Triciclo', 'Cabina cerrada'],
};

const COLORS = [
  'Blanco',
  'Negro',
  'Rojo',
  'Azul',
  'Gris',
  'Plata',
  'Verde',
  'Amarillo',
  'Guinda',
  'Naranja',
];

const PLATE_STATES = [
  'Oaxaca',
  'Ciudad de Mexico',
  'Puebla',
  'Veracruz',
  'Estado de Mexico',
  'Chiapas',
];

const INSURERS = [
  'Qualitas',
  'AXA',
  'GNP',
  'Seguros Banorte',
  'Mapfre',
  'HDI',
  'Seguros del Sur',
];

const SERVICES = [
  'Particular',
  'Publico',
  'Carga',
  'Oficial',
  'Mercantil',
  'Transporte de personal',
];

const DRIVER_SEXES = ['Masculino', 'Femenino'];

const FIRST_NAMES = [
  'Jose',
  'Juan',
  'Luis',
  'Carlos',
  'Miguel',
  'Pedro',
  'Rosa',
  'Maria',
  'Ana',
  'Lucia',
  'Daniela',
  'Patricia',
  'Fernando',
  'Ricardo',
  'Javier',
  'Marco',
  'Alberto',
  'Diego',
  'Ernesto',
  'Gabriela',
];

const LAST_NAMES = [
  'Perez',
  'Lopez',
  'Martinez',
  'Hernandez',
  'Garcia',
  'Ramirez',
  'Sanchez',
  'Gomez',
  'Torres',
  'Vasquez',
  'Cruz',
  'Ortiz',
  'Jimenez',
  'Ruiz',
  'Mendoza',
  'Castillo',
  'Bautista',
  'Flores',
  'Morales',
  'Rojas',
];

const ROAD_REFERENCES = [
  'frente al acceso principal',
  'a la altura del semaforo',
  'en el carril central',
  'junto a la parada de transporte',
  'casi esquina con avenida principal',
  'a unos metros del puente peatonal',
  'en sentido de norte a sur',
  'con direccion al centro historico',
];

const OAXACA_POINTS: GeoPoint[] = [
  {
    calle: 'Calzada Madero',
    colonia: 'Centro',
    codigoPostal: '68000',
    latitud: 17.0678,
    longitud: -96.7164,
    referencia: 'frente al mercado de abasto',
  },
  {
    calle: 'Avenida Universidad',
    colonia: 'Ex Hacienda Candiani',
    codigoPostal: '68130',
    latitud: 17.0498,
    longitud: -96.7211,
    referencia: 'cerca de Ciudad Universitaria',
  },
  {
    calle: 'Calzada Heroico Colegio Militar',
    colonia: 'Reforma',
    codigoPostal: '68050',
    latitud: 17.0815,
    longitud: -96.7071,
    referencia: 'a la altura de la zona bancaria',
  },
  {
    calle: 'Periferico',
    colonia: 'Ninos Heroes',
    codigoPostal: '68080',
    latitud: 17.0716,
    longitud: -96.7332,
    referencia: 'frente a la terminal',
  },
  {
    calle: 'Boulevard Eduardo Vasconcelos',
    colonia: 'Jalatlaco',
    codigoPostal: '68080',
    latitud: 17.0608,
    longitud: -96.7112,
    referencia: 'cerca del estadio',
  },
  {
    calle: 'Avenida Ferrocarril',
    colonia: 'Santa Rosa',
    codigoPostal: '68039',
    latitud: 17.0971,
    longitud: -96.7248,
    referencia: 'en la zona comercial',
  },
  {
    calle: 'Carretera Internacional',
    colonia: 'Volcanes',
    codigoPostal: '68020',
    latitud: 17.0838,
    longitud: -96.6945,
    referencia: 'a la altura del crucero',
  },
  {
    calle: 'Avenida Mexico 68',
    colonia: 'Colonia Olimpica',
    codigoPostal: '68104',
    latitud: 17.0487,
    longitud: -96.7039,
    referencia: 'junto a la unidad deportiva',
  },
  {
    calle: 'Prolongacion de La Noria',
    colonia: 'La Noria',
    codigoPostal: '68083',
    latitud: 17.0516,
    longitud: -96.7156,
    referencia: 'en la incorporacion vial',
  },
  {
    calle: 'Riberas del Atoyac',
    colonia: 'Candiani',
    codigoPostal: '68130',
    latitud: 17.0431,
    longitud: -96.7296,
    referencia: 'en el paso a desnivel',
  },
  {
    calle: 'Calle de Armenta y Lopez',
    colonia: 'Centro',
    codigoPostal: '68000',
    latitud: 17.0589,
    longitud: -96.7264,
    referencia: 'cerca del zocalo',
  },
  {
    calle: 'Calzada Niños Heroes de Chapultepec',
    colonia: 'Reforma',
    codigoPostal: '68050',
    latitud: 17.0739,
    longitud: -96.7031,
    referencia: 'frente al parque',
  },
];

const ACCIDENT_PROFILES: AccidentProfile[] = [
  {
    tipoAccidente: 'Choque por alcance',
    magnitudes: ['Leve', 'Media'],
    injuryProbability: 0.24,
    fatalProbability: 0.01,
    damageRange: [5000, 22000],
    resultsTemplates: [
      'Solo danos materiales entre unidades involucradas.',
      'Afectaciones menores y congestion vial momentanea.',
      'Un conductor con molestias menores, sin riesgo vital.',
    ],
  },
  {
    tipoAccidente: 'Corte de circulacion',
    magnitudes: ['Media', 'Considerable'],
    injuryProbability: 0.36,
    fatalProbability: 0.02,
    damageRange: [9000, 38000],
    resultsTemplates: [
      'Se reportan danos materiales y afectacion parcial de la circulacion.',
      'Una persona lesionada estable y retiro de unidades con grua.',
      'Intervencion de ajustadores y cierre de carril por maniobras.',
    ],
  },
  {
    tipoAccidente: 'Impacto contra objeto fijo',
    magnitudes: ['Leve', 'Media', 'Alta'],
    injuryProbability: 0.28,
    fatalProbability: 0.05,
    damageRange: [7000, 60000],
    resultsTemplates: [
      'Danos de consideracion en el frente del vehiculo.',
      'Conductor con lesiones y danos al mobiliario urbano.',
      'Sin terceros involucrados; se resguarda el vehiculo.',
    ],
  },
  {
    tipoAccidente: 'Atropellamiento',
    magnitudes: ['Alta', 'Grave'],
    injuryProbability: 0.72,
    fatalProbability: 0.14,
    damageRange: [4000, 28000],
    resultsTemplates: [
      'Peaton lesionado y traslado inmediato a hospital.',
      'Persona atropellada con atencion prehospitalaria en el sitio.',
      'Intervencion de peritos por lesiones de consideracion.',
    ],
  },
  {
    tipoAccidente: 'Volcadura',
    magnitudes: ['Alta', 'Grave'],
    injuryProbability: 0.58,
    fatalProbability: 0.09,
    damageRange: [30000, 120000],
    resultsTemplates: [
      'Volcadura lateral con afectaciones totales en la unidad.',
      'Dos personas lesionadas y cierre parcial de vialidad.',
      'Unidad asegurada para peritaje por danos severos.',
    ],
  },
  {
    tipoAccidente: 'Salida de camino',
    magnitudes: ['Media', 'Alta'],
    injuryProbability: 0.42,
    fatalProbability: 0.05,
    damageRange: [12000, 65000],
    resultsTemplates: [
      'Danos materiales considerables y maniobras de rescate.',
      'Conductor lesionado estable tras perder el control.',
      'Afectacion a cuneta y retiro del vehiculo con grua.',
    ],
  },
  {
    tipoAccidente: 'Choque lateral',
    magnitudes: ['Media', 'Considerable'],
    injuryProbability: 0.34,
    fatalProbability: 0.02,
    damageRange: [8000, 35000],
    resultsTemplates: [
      'Danos en salpicaderas y puertas de ambos vehiculos.',
      'Un ocupante valorado en sitio por contusion cervical.',
      'Se realiza retiro de unidades para liberar el crucero.',
    ],
  },
  {
    tipoAccidente: 'Choque con motocicleta',
    magnitudes: ['Media', 'Alta'],
    injuryProbability: 0.61,
    fatalProbability: 0.06,
    damageRange: [5000, 42000],
    resultsTemplates: [
      'Motociclista lesionado y vehiculo particular con danos frontales.',
      'Caida de motocicleta posterior al impacto con automovil.',
      'Traslado de lesionado y aseguramiento de unidad involucrada.',
    ],
  },
  {
    tipoAccidente: 'Carambola',
    magnitudes: ['Alta', 'Grave'],
    injuryProbability: 0.49,
    fatalProbability: 0.04,
    damageRange: [25000, 150000],
    resultsTemplates: [
      'Participan varias unidades con afectacion severa a la circulacion.',
      'Lesionados estables y retiro escalonado de unidades.',
      'Choque multiple con danos materiales cuantiosos.',
    ],
  },
];

function createRandomGenerator(seed: number) {
  let state = seed >>> 0;

  return function nextRandom() {
    state += 0x6d2b79f5;
    let result = Math.imul(state ^ (state >>> 15), 1 | state);
    result ^= result + Math.imul(result ^ (result >>> 7), 61 | result);
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
}

function randomInt(random: () => number, min: number, max: number): number {
  return Math.floor(random() * (max - min + 1)) + min;
}

function pickOne<T>(random: () => number, values: T[]): T {
  return values[randomInt(random, 0, values.length - 1)];
}

function maybe<T>(random: () => number, threshold: number, factory: () => T): T | undefined {
  return random() <= threshold ? factory() : undefined;
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

function buildTarjetaIdentifier(sequence: number, year: number): string {
  return `${String(sequence).padStart(3, '0')}/${year}`;
}

function buildTarjetaCausalidad(vehiculos: SeedVehiculoInput[]): string {
  return JSON.stringify(
    vehiculos.map((vehiculo) => ({
      numeroVehiculo: vehiculo.numeroVehiculo,
      causalidad: vehiculo.causalidad.trim(),
    })),
  );
}

function buildFullName(random: () => number): string {
  return `${pickOne(random, FIRST_NAMES)} ${pickOne(random, LAST_NAMES)} ${pickOne(
    random,
    LAST_NAMES,
  )}`;
}

function buildUnitCode(index: number): string {
  return `Vial-${String((index % 24) + 1).padStart(2, '0')}`;
}

function buildAddressNumber(random: () => number): string {
  return String(randomInt(random, 10, 780));
}

function buildDate(currentYear: number, index: number): string {
  const month = (index % 12) + 1;
  const day = ((index * 3) % 27) + 1;
  return `${currentYear}-${pad(month)}-${pad(day)}`;
}

function buildTimeRange(random: () => number) {
  const hour = randomInt(random, 0, 23);
  const minute = randomInt(random, 0, 59);
  const durationMinutes = randomInt(random, 18, 145);
  const startMinutes = hour * 60 + minute;
  const endMinutes = Math.min(startMinutes + durationMinutes, 23 * 60 + 59);

  return {
    horaInicio: `${pad(Math.floor(startMinutes / 60))}:${pad(startMinutes % 60)}:00`,
    horaTermino: `${pad(Math.floor(endMinutes / 60))}:${pad(endMinutes % 60)}:00`,
  };
}

function buildLocation(random: () => number) {
  const point = pickOne(random, OAXACA_POINTS);
  const latitud = Number((point.latitud + (random() - 0.5) * 0.006).toFixed(7));
  const longitud = Number((point.longitud + (random() - 0.5) * 0.006).toFixed(7));
  const numeroExterior = buildAddressNumber(random);
  const referenciaSecundaria = pickOne(random, ROAD_REFERENCES);

  return {
    calle: point.calle,
    colonia: point.colonia,
    codigoPostal: point.codigoPostal,
    direccionCompleta: `${point.calle} ${numeroExterior}, ${point.colonia}, ${CITY_NAME}, ${STATE_NAME}, ${point.codigoPostal}`,
    latitud,
    longitud,
    lugar: `${point.calle}, ${point.referencia}`,
    municipio: CITY_NAME,
    numeroExterior,
    referencias: `${point.referencia}, ${referenciaSecundaria}`,
  };
}

function buildVehiclePlate(random: () => number): string {
  return `${String.fromCharCode(65 + randomInt(random, 0, 25))}${String.fromCharCode(
    65 + randomInt(random, 0, 25),
  )}${String.fromCharCode(65 + randomInt(random, 0, 25))}-${randomInt(
    random,
    100,
    999,
  )}-${String.fromCharCode(65 + randomInt(random, 0, 25))}`;
}

function buildVehicleSerie(sequence: number, vehicleNumber: number): string {
  return `OAX${String(sequence).padStart(4, '0')}${String(vehicleNumber).padStart(2, '0')}SER`;
}

function buildCausalidad(random: () => number): string {
  return pickOne(random, [
    'No guardar la distancia de seguridad',
    'Invadir carril preferente',
    'Circular a velocidad inmoderada',
    'No respetar la luz roja del semaforo',
    'Dar vuelta prohibida sin precaucion',
    'No ceder el paso al peaton',
    'Cambiar intempestivamente de carril',
    'Conducir distraido con dispositivo movil',
    'Realizar maniobra de reversa sin apoyo',
    'Ingresar a cruce sin preferencia',
    'Conducir en aparente estado de ebriedad',
    'No conservar control de la unidad por piso mojado',
  ]);
}

function buildDamageDescription(random: () => number, claseVehiculo: string): string {
  const part = pickOne(random, [
    'defensa delantera',
    'defensa trasera',
    'salpicadera izquierda',
    'puerta del copiloto',
    'cofre',
    'faro derecho',
    'carenado frontal',
    'costado izquierdo',
    'estructura posterior',
  ]);

  return `Danos visibles en ${part} del ${claseVehiculo.toLowerCase()}`;
}

function buildVehicle(
  random: () => number,
  sequence: number,
  vehicleNumber: number,
  profile: AccidentProfile,
  peopleCount: number,
): SeedVehiculoInput {
  const claseVehiculo = pickOne(random, VEHICLE_CLASSES);
  const marca = pickOne(random, BRANDS_BY_CLASS[claseVehiculo]);
  const tipo = pickOne(random, VEHICLE_TYPES_BY_CLASS[claseVehiculo]);
  const color = pickOne(random, COLORS);
  const conductorNombre = maybe(random, 0.9, () => buildFullName(random));
  const propietarioNombre = maybe(random, 0.82, () => buildFullName(random));
  const estimatedDamage = randomInt(
    random,
    profile.damageRange[0],
    profile.damageRange[1],
  );
  const servicio = maybe(random, 0.82, () => pickOne(random, SERVICES));
  const shouldIncludePlate = claseVehiculo !== 'Bicicleta' && random() <= 0.92;
  const shouldIncludeSerie = random() <= 0.88;
  const shouldIncludeInsurance = claseVehiculo !== 'Bicicleta' && random() <= 0.74;
  const shouldIncludeOwnerData = random() <= 0.68;
  const shouldIncludeDriverData = random() <= 0.9;
  const shouldIncludeSite = servicio === 'Publico' || servicio === 'Mercantil';

  return {
    numeroVehiculo: vehicleNumber,
    claseVehiculo,
    marca,
    tipo,
    color,
    placas: shouldIncludePlate ? buildVehiclePlate(random) : undefined,
    estadoPlacas: shouldIncludePlate ? pickOne(random, PLATE_STATES) : undefined,
    modelo: maybe(random, 0.87, () => randomInt(random, 2001, 2025)),
    numeroSerie: shouldIncludeSerie
      ? buildVehicleSerie(sequence, vehicleNumber)
      : undefined,
    conductorNombre: shouldIncludeDriverData ? conductorNombre : undefined,
    conductorEdad: shouldIncludeDriverData
      ? randomInt(random, 18, 67)
      : undefined,
    estadoClinico: shouldIncludeDriverData
      ? pickOne(random, DRIVER_STATES)
      : undefined,
    danos: maybe(random, 0.86, () => buildDamageDescription(random, claseVehiculo)),
    estimadoDanos: maybe(random, 0.84, () => `${estimatedDamage}.00`),
    aseguradora: shouldIncludeInsurance ? pickOne(random, INSURERS) : undefined,
    domicilio: shouldIncludeOwnerData
      ? `${pickOne(random, OAXACA_POINTS).colonia}, ${CITY_NAME}, ${STATE_NAME}`
      : undefined,
    propietarioNombre: shouldIncludeOwnerData ? propietarioNombre : undefined,
    propietarioEdad: shouldIncludeOwnerData
      ? randomInt(random, 22, 72)
      : undefined,
    causalidad:
      vehicleNumber === 1
        ? buildCausalidad(random)
        : maybe(random, 0.55, () => buildCausalidad(random)) ??
          'Sin maniobra evasiva suficiente ante el hecho',
    conductorSexo: shouldIncludeDriverData ? pickOne(random, DRIVER_SEXES) : undefined,
    servicio,
    sitioRazonSocial: shouldIncludeSite
      ? pickOne(random, [
          'Sitio Centro Historico',
          'Taxi Alameda',
          'Transportes Oaxaca Centro',
          'Ruta Universidad',
          'Logistica Regional del Sur',
        ])
      : undefined,
  };
}

function buildVictimProfile(
  random: () => number,
  vehicleCount: number,
  profile: AccidentProfile,
) {
  const fatal = random() <= profile.fatalProbability ? randomInt(random, 1, 2) : 0;
  const injured =
    fatal > 0
      ? randomInt(random, 1, Math.max(vehicleCount + 1, 2))
      : random() <= profile.injuryProbability
        ? randomInt(random, 1, Math.max(vehicleCount + 2, 2))
        : 0;
  const peopleCount = Math.max(vehicleCount, vehicleCount + randomInt(random, 0, 4));
  const safePeople = Math.max(peopleCount - fatal - injured, 0);

  return {
    heridos: injured,
    ilesos: safePeople,
    muertos: fatal,
    personasInvolucradas: fatal + injured + safePeople,
  };
}

function buildResultados(
  random: () => number,
  profile: AccidentProfile,
  victimProfile: ReturnType<typeof buildVictimProfile>,
) {
  const summary = pickOne(random, profile.resultsTemplates);

  if (victimProfile.muertos > 0) {
    return `${summary} Se confirma ${victimProfile.muertos} persona fallecida y ${victimProfile.heridos} lesionada(s).`;
  }

  if (victimProfile.heridos > 0) {
    return `${summary} Se reportan ${victimProfile.heridos} lesionado(s) y ${victimProfile.ilesos} ileso(s).`;
  }

  return `${summary} No se reportan personas lesionadas.`;
}

function buildObservaciones(random: () => number): string {
  return pickOne(random, [
    'Se solicito apoyo de grua para retiro de unidad siniestrada.',
    'Ajustadores arribaron al lugar para deslinde de responsabilidades.',
    'Se documento senalamiento preventivo y fotografia de la escena.',
    'Se liberaron carriles tras concluir maniobras y peritaje inicial.',
    'La unidad fue trasladada al encierro oficial correspondiente.',
    'Se elaboro croquis y cadena de custodia de indicios de circulacion.',
  ]);
}

function buildTarjeta(
  random: () => number,
  currentYear: number,
  sequence: number,
  official: SeedOfficialProfile,
): SeedTarjetaInput {
  const profile = pickOne(random, ACCIDENT_PROFILES);
  const location = buildLocation(random);
  const shift = pickOne(random, SHIFTS);
  const times = buildTimeRange(random);
  const vehicleCount = randomInt(random, 1, 4);
  const victimProfile = buildVictimProfile(random, vehicleCount, profile);
  const primerRespondiente = official.nombreCompleto;
  const includeGeodata = random() <= 0.93;
  const includeAgreementReason = random() <= 0.35;
  const includeReferences = random() <= 0.78;
  const includeTermino = random() <= 0.86;
  const includeRespondienteGrade = random() <= 0.82;
  const includeAdscription = random() <= 0.86;
  const includeUnit = random() <= 0.8;
  const includePrimerUnidad = random() <= 0.88;
  const includeObservaciones = random() <= 0.84;
  const includeAccompaniments = random() <= 0.67;

  const vehiculos = Array.from({ length: vehicleCount }, (_, vehicleIndex) =>
    buildVehicle(
      random,
      sequence,
      vehicleIndex + 1,
      profile,
      victimProfile.personasInvolucradas,
    ),
  );

  const elaboraNombre = official.nombreCompleto;
  const elaboraGrado = official.grado;
  const primerRespondienteGrado = includeRespondienteGrade
    ? official.grado
    : undefined;

  return {
    ownerUserId: official.id,
    sector: pickOne(random, SECTORS),
    fecha: buildDate(currentYear, sequence - 1),
    horaInicio: times.horaInicio,
    horaTermino: includeTermino ? times.horaTermino : undefined,
    lugar: location.lugar,
    latitud: includeGeodata ? location.latitud : undefined,
    longitud: includeGeodata ? location.longitud : undefined,
    direccionCompleta: includeGeodata ? location.direccionCompleta : undefined,
    calle: includeGeodata ? location.calle : undefined,
    numeroExterior: includeGeodata ? location.numeroExterior : undefined,
    colonia: includeGeodata ? location.colonia : undefined,
    municipio: includeGeodata ? location.municipio : undefined,
    estado: includeGeodata ? STATE_NAME : undefined,
    codigoPostal: includeGeodata ? location.codigoPostal : undefined,
    referencias: includeReferences ? location.referencias : undefined,
    primerRespondienteGrado,
    primerRespondiente,
    primerRespondienteAcompanantesCantidad: includeAccompaniments
      ? randomInt(random, 0, 3)
      : undefined,
    primerRespondienteUnidad: includePrimerUnidad ? buildUnitCode(sequence + 3) : undefined,
    resultados: buildResultados(random, profile, victimProfile),
    elaboraGrado,
    elaboraNombre,
    elaboraAdscripcion: includeAdscription ? DEFAULT_ADSCRIPTION : undefined,
    tipoAccidente: profile.tipoAccidente,
    magnitudAccidente: pickOne(random, profile.magnitudes),
    personasInvolucradas: victimProfile.personasInvolucradas,
    muertos: victimProfile.muertos,
    heridos: victimProfile.heridos,
    ilesos: victimProfile.ilesos,
    tipoAcuerdo: pickOne(random, AGREEMENTS),
    motivoPuestaMp: includeAgreementReason ? pickOne(random, MOTIVO_PUESTA_MP) : undefined,
    observaciones: includeObservaciones ? buildObservaciones(random) : undefined,
    turno: shift,
    unidad: includeUnit ? buildUnitCode(sequence) : undefined,
    vehiculos,
  };
}

function buildSeedTarjetas(
  currentYear: number,
  officials: SeedOfficialProfile[],
): SeedTarjetaInput[] {
  const random = createRandomGenerator(20260413);

  // Generamos variedad controlada para cubrir combinaciones de campos obligatorios
  // y opcionales sin perder reproducibilidad entre ejecuciones del seed.
  return Array.from({ length: TOTAL_TARJETAS }, (_, index) =>
    buildTarjeta(
      random,
      currentYear,
      index + 1,
      officials[index % officials.length],
    ),
  );
}

async function run(): Promise<void> {
  const currentYear = new Date().getFullYear();

  await appDataSource.initialize();

  try {
    await appDataSource.transaction(async (manager) => {
      const tarjetaRepository = manager.getRepository(TarjetaInformativa);
      const vehiculoRepository = manager.getRepository(TarjetaVehiculo);
      const userRepository = manager.getRepository(User);
      const oficialUsers = await userRepository.find({
        where: {
          activo: true,
          rol: UserRole.OFICIAL,
        },
        order: {
          username: 'ASC',
        },
      });

      if (oficialUsers.length === 0) {
        throw new Error(
          'No hay usuarios oficiales activos. Ejecuta primero el seed de usuarios.',
        );
      }

      const officials = oficialUsers.map((official) => ({
        id: official.id,
        nombreCompleto: official.nombreCompleto,
        grado: official.grado,
      }));
      const seedTarjetas = buildSeedTarjetas(currentYear, officials);

      // This reset keeps seeded folios deterministic so the first card is always 001/currentYear.
      await manager.query(
        'TRUNCATE TABLE tarjeta_vehiculos, tarjetas_informativas RESTART IDENTITY CASCADE',
      );

      for (const [index, seedTarjeta] of seedTarjetas.entries()) {
        const nomenclatura = buildTarjetaIdentifier(index + 1, currentYear);
        const tarjeta = await tarjetaRepository.save(
          tarjetaRepository.create({
            ownerUserId: seedTarjeta.ownerUserId,
            sector: seedTarjeta.sector,
            fecha: seedTarjeta.fecha,
            horaInicio: seedTarjeta.horaInicio,
            horaTermino: seedTarjeta.horaTermino ?? null,
            nomenclatura,
            lugar: seedTarjeta.lugar,
            latitud: seedTarjeta.latitud ?? null,
            longitud: seedTarjeta.longitud ?? null,
            direccionCompleta: seedTarjeta.direccionCompleta ?? null,
            calle: seedTarjeta.calle ?? null,
            numeroExterior: seedTarjeta.numeroExterior ?? null,
            colonia: seedTarjeta.colonia ?? null,
            municipio: seedTarjeta.municipio ?? null,
            estado: seedTarjeta.estado ?? null,
            codigoPostal: seedTarjeta.codigoPostal ?? null,
            referencias: seedTarjeta.referencias ?? null,
            primerRespondienteGrado:
              seedTarjeta.primerRespondienteGrado ?? null,
            primerRespondiente: seedTarjeta.primerRespondiente,
            primerRespondienteAcompanantesCantidad:
              seedTarjeta.primerRespondienteAcompanantesCantidad ?? null,
            primerRespondienteUnidad:
              seedTarjeta.primerRespondienteUnidad ?? null,
            causalidad: buildTarjetaCausalidad(seedTarjeta.vehiculos),
            resultados: seedTarjeta.resultados ?? null,
            elaboraGrado: seedTarjeta.elaboraGrado ?? null,
            elaboraNombre: seedTarjeta.elaboraNombre,
            elaboraAdscripcion: seedTarjeta.elaboraAdscripcion ?? null,
            tipoAccidente: seedTarjeta.tipoAccidente ?? null,
            magnitudAccidente: seedTarjeta.magnitudAccidente ?? null,
            personasInvolucradas: seedTarjeta.personasInvolucradas ?? null,
            muertos: seedTarjeta.muertos ?? null,
            heridos: seedTarjeta.heridos ?? null,
            ilesos: seedTarjeta.ilesos ?? null,
            tipoAcuerdo: seedTarjeta.tipoAcuerdo ?? null,
            motivoPuestaMp: seedTarjeta.motivoPuestaMp ?? null,
            observaciones: seedTarjeta.observaciones ?? null,
            turno: seedTarjeta.turno ?? null,
            unidad: seedTarjeta.unidad ?? null,
          }),
        );

        await vehiculoRepository.save(
          seedTarjeta.vehiculos.map((vehiculo) =>
            vehiculoRepository.create({
              tarjetaId: tarjeta.id,
              numeroVehiculo: vehiculo.numeroVehiculo,
              claseVehiculo: vehiculo.claseVehiculo,
              marca: vehiculo.marca,
              tipo: vehiculo.tipo,
              color: vehiculo.color,
              placas: vehiculo.placas ?? null,
              estadoPlacas: vehiculo.estadoPlacas ?? null,
              modelo: vehiculo.modelo ?? null,
              numeroSerie: vehiculo.numeroSerie ?? null,
              conductorNombre: vehiculo.conductorNombre ?? null,
              conductorEdad: vehiculo.conductorEdad ?? null,
              estadoClinico: vehiculo.estadoClinico ?? null,
              danos: vehiculo.danos ?? null,
              estimadoDanos: vehiculo.estimadoDanos ?? null,
              aseguradora: vehiculo.aseguradora ?? null,
              domicilio: vehiculo.domicilio ?? null,
              propietarioNombre: vehiculo.propietarioNombre ?? null,
              propietarioEdad: vehiculo.propietarioEdad ?? null,
              causalidad: vehiculo.causalidad,
              conductorSexo: vehiculo.conductorSexo ?? null,
              servicio: vehiculo.servicio ?? null,
              sitioRazonSocial: vehiculo.sitioRazonSocial ?? null,
            }),
          ),
        );
      }
    });

    const tarjetaRepository = appDataSource.getRepository(TarjetaInformativa);
    const totalTarjetas = await tarjetaRepository.count();

    console.log(
      `Tarjeta seed completed with ${totalTarjetas} cards starting at ${buildTarjetaIdentifier(
        1,
        currentYear,
      )}.`,
    );
  } finally {
    await appDataSource.destroy();
  }
}

run().catch((error: unknown) => {
  console.error('Tarjeta seed failed.', error);
  process.exitCode = 1;
});
