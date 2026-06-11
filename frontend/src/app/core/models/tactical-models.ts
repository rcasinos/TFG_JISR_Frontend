// ─── Coordinates ─────────────────────────────────────────────────────────────

export interface LatLon {
  lat: number;
  lon: number;
  alt?: number; // metros MSL
}

// ─── Units ───────────────────────────────────────────────────────────────────

export type EstadoUnidad =
  | 'SEGURO'
  | 'EN_MOVIMIENTO'
  | 'EN_COMBATE'
  | 'CONTACTO'
  | 'SIN_COMUNICACION';

export type TipoUnidad = 'TERRESTRE' | 'UAV' | 'APOYO';

export interface CommandoUnit {
  id: string;
  nombre: string;
  indicativo: string;           // callsign táctico, e.g. 'SILVERBACK-01'
  tipo: TipoUnidad;
  coordenadas: LatLon;
  mgrs: string;                 // cadena MGRS para visualización
  estado: EstadoUnidad;
  heading: number;              // grados 0-359
  velocidad: number;            // km/h
  ultimaActualizacion: Date;
}

// ─── Telemetry ────────────────────────────────────────────────────────────────

export interface TelemetryData {
  unidadId: string;
  timestamp: Date;
  pitch: number;        // grados (morro arriba = positivo)
  roll: number;         // grados (viraje derecha = positivo)
  heading: number;      // grados 0-359
  altitud: number;      // metros AGL
  velocidad: number;    // km/h
  cargaMotor: number;   // % 0-100
  temperatura: number;  // °C temperatura motor
  bateria: number;      // % 0-100
  gpsAccuracy: number;  // metros CEP
}

// ─── Targets ──────────────────────────────────────────────────────────────────

export type NivelAmenaza = 'BAJO' | 'MEDIO' | 'ALTO' | 'CRITICO';

export interface TargetLock {
  id: string;
  designacion: string;   // e.g. 'OBJETIVO ALFA'
  coordenadas: LatLon;
  distancia: number;     // metros desde el observador
  elevacion: number;     // grados sobre/bajo el horizonte
  azimut: number;        // grados de marcación
  nivelAmenaza: NivelAmenaza;
  confirmado: boolean;
  timestamp: Date;
}

// ─── COP State snapshot ───────────────────────────────────────────────────────

export interface CopSnapshot {
  unidades: CommandoUnit[];
  telemetria: Record<string, TelemetryData>;
  objetivos: TargetLock[];
  timestamp: Date;
}
