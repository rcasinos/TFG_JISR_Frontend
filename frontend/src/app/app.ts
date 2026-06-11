import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TacticalMap } from './features/cop/tactical-map/tactical-map';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, TacticalMap],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
