import { Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BehaviorSubject, interval, Observable } from 'rxjs';

import type {
  CommandoUnit,
  CopSnapshot,
  TargetLock,
  TelemetryData,
} from '../models/tactical-models';

// ─── Mock seed data ───────────────────────────────────────────────────────────

const TICK_MS = 2000;

const SEED_UNITS: CommandoUnit[] = [
  {
    id: 'SB-01',
    nombre: 'Silverback',
    indicativo: 'SILVERBACK-01',
    tipo: 'TERRESTRE',
    coordenadas: { lat: 38.8731, lon: -6.973, alt: 210 },
    mgrs: '29SPC87316973',
    estado: 'EN_MOVIMIENTO',
    heading: 47,
    velocidad: 28,
    ultimaActualizacion: new Date(),
  },
  {
    id: 'UAV-01',
    nombre: 'Eagle',
    indicativo: 'EAGLE-01',
    tipo: 'UAV',
    coordenadas: { lat: 38.885, lon: -6.96, alt: 850 },
    mgrs: '29SPC88509600',
    estado: 'SEGURO',
    heading: 135,
    velocidad: 120,
    ultimaActualizacion: new Date(),
  },
];

const SEED_TARGETS: TargetLock[] = [
  {
    id: 'TGT-001',
    designacion: 'OBJETIVO ALFA',
    coordenadas: { lat: 38.89, lon: -6.945 },
    distancia: 2340,
    elevacion: -2.4,
    azimut: 52,
    nivelAmenaza: 'ALTO',
    confirmado: true,
    timestamp: new Date(),
  },
  {
    id: 'TGT-002',
    designacion: 'OBJETIVO BRAVO',
    coordenadas: { lat: 38.862, lon: -6.981 },
    distancia: 1820,
    elevacion: 1.1,
    azimut: 218,
    nivelAmenaza: 'MEDIO',
    confirmado: false,
    timestamp: new Date(),
  },
];

// ─── Service ──────────────────────────────────────────────────────────────────

@Injectable({ providedIn: 'root' })
export class CopDataService {
  private tick = 0;

  private readonly _unidades$ = new BehaviorSubject<CommandoUnit[]>(
    structuredClone(SEED_UNITS),
  );
  private readonly _telemetria$ = new BehaviorSubject<TelemetryData>(
    this.buildUavTelemetry(0),
  );
  private readonly _objetivos$ = new BehaviorSubject<TargetLock[]>(
    structuredClone(SEED_TARGETS),
  );

  // Exposed as read-only observables — components never push directly
  readonly unidades$: Observable<CommandoUnit[]> = this._unidades$.asObservable();
  readonly telemetria$: Observable<TelemetryData> = this._telemetria$.asObservable();
  readonly objetivos$: Observable<TargetLock[]> = this._objetivos$.asObservable();

  constructor() {
    // takeUntilDestroyed() is valid here because constructor is an injection context
    interval(TICK_MS)
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.onTick());
  }

  /** Point-in-time snapshot — useful for non-reactive consumers */
  snapshot(): CopSnapshot {
    return {
      unidades: this._unidades$.getValue(),
      telemetria: { 'UAV-01': this._telemetria$.getValue() },
      objetivos: this._objetivos$.getValue(),
      timestamp: new Date(),
    };
  }

  // ─── Simulation engine ──────────────────────────────────────────────────────

  private onTick(): void {
    this.tick++;
    this._unidades$.next(this._unidades$.getValue().map(u => this.advanceUnit(u)));
    this._telemetria$.next(this.buildUavTelemetry(this.tick));
  }

  private advanceUnit(unit: CommandoUnit): CommandoUnit {
    switch (unit.id) {
      case 'SB-01':  return this.advanceSilverback(unit);
      case 'UAV-01': return this.orbitUav(unit);
      default:       return unit;
    }
  }

  // Silverback: patrulla NE lenta con eventos de contacto periódicos
  private advanceSilverback(unit: CommandoUnit): CommandoUnit {
    const t = this.tick;
    return {
      ...unit,
      coordenadas: {
        ...unit.coordenadas,
        lat: unit.coordenadas.lat + 0.000085,
        lon: unit.coordenadas.lon + 0.000055,
      },
      heading: Math.round((47 + Math.sin(t * 0.3) * 14 + 360) % 360),
      velocidad: Math.round(24 + Math.random() * 8),
      estado: t % 10 === 0 ? 'CONTACTO' : 'EN_MOVIMIENTO',
      ultimaActualizacion: new Date(),
    };
  }

  // UAV Eagle: órbita circular sobre punto fijo
  private orbitUav(unit: CommandoUnit): CommandoUnit {
    const angle = (this.tick * 0.18) % (2 * Math.PI);
    const R = 0.011;
    const cx = 38.885;
    const cy = -6.96;
    return {
      ...unit,
      coordenadas: {
        lat: cx + Math.sin(angle) * R,
        lon: cy + Math.cos(angle) * R,
        alt: 850 + Math.sin(this.tick * 0.2) * 18,
      },
      heading: Math.round(((angle * 180) / Math.PI + 90 + 360) % 360),
      velocidad: Math.round(116 + Math.random() * 8),
      ultimaActualizacion: new Date(),
    };
  }

  private buildUavTelemetry(t: number): TelemetryData {
    return {
      unidadId: 'UAV-01',
      timestamp: new Date(),
      pitch:       +( Math.sin(t * 0.4)  * 8   ).toFixed(1),
      roll:        +(Math.cos(t * 0.35)  * 12  ).toFixed(1),
      heading:     Math.round(((t * 10) + 135) % 360),
      altitud:     Math.round(850 + Math.sin(t * 0.2) * 18),
      velocidad:   Math.round(116 + Math.random() * 8),
      cargaMotor:  +(62 + Math.sin(t * 0.5) * 8).toFixed(1),
      temperatura: +(74 + Math.sin(t * 0.22) * 5).toFixed(1),
      bateria:     +Math.max(20, 95 - t * 0.08).toFixed(1),
      gpsAccuracy: +(1.2 + Math.random() * 0.9).toFixed(1),
    };
  }
}
