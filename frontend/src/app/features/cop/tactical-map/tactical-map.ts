import { Component, inject } from '@angular/core';
import { NgClass } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';

import { CopDataService } from '../../../core/services/cop-data.service';
import type { LatLon, NivelAmenaza } from '../../../core/models/tactical-models';

// ─── Projection constants ─────────────────────────────────────────────────────
// viewBox is 0 0 100 100; center = (50, 50).
// SCALE: SVG units per degree — tune to control visible area.
const MAP_CENTER: LatLon = { lat: 38.876, lon: -6.965 };
const SCALE = 2200;

// ─── Reticle tick marks (precomputed, static) ─────────────────────────────────
interface Tick { x1: number; y1: number; x2: number; y2: number; major: boolean }

function buildTicks(): Tick[] {
  return Array.from({ length: 36 }, (_, i) => {
    const deg = i * 10;
    const rad = (deg * Math.PI) / 180;
    const isMajor = deg % 90 === 0;
    const r1 = isMajor ? 34.5 : 36.5;
    const r2 = 38;
    return {
      x1: +(50 + r1 * Math.sin(rad)).toFixed(3),
      y1: +(50 - r1 * Math.cos(rad)).toFixed(3),
      x2: +(50 + r2 * Math.sin(rad)).toFixed(3),
      y2: +(50 - r2 * Math.cos(rad)).toFixed(3),
      major: isMajor,
    };
  });
}

// ─── Component ────────────────────────────────────────────────────────────────

@Component({
  selector: 'app-tactical-map',
  standalone: true,
  imports: [NgClass],
  templateUrl: './tactical-map.html',
  styleUrl: './tactical-map.scss',
})
export class TacticalMap {
  private readonly cop = inject(CopDataService);

  protected readonly units   = toSignal(this.cop.unidades$,  { initialValue: [] });
  protected readonly targets = toSignal(this.cop.objetivos$, { initialValue: [] });

  protected readonly ticks = buildTicks();

  /** Convert lat/lon to SVG percentage coordinates (viewBox 0 0 100 100). */
  protected toPos(lat: number, lon: number): { x: number; y: number } {
    return {
      x: +(50 + (lon - MAP_CENTER.lon) * SCALE).toFixed(2),
      y: +(50 - (lat - MAP_CENTER.lat) * SCALE).toFixed(2),
    };
  }

  /** CSS color for threat level — used on SVG strokes and label text. */
  protected threatColor(nivel: NivelAmenaza): string {
    const map: Record<NivelAmenaza, string> = {
      BAJO:    '#00e676',
      MEDIO:   '#ffaa00',
      ALTO:    '#ff6b35',
      CRITICO: '#ff2b2b',
    };
    return map[nivel];
  }
}
