import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SimulationService } from '../../../core/services/simulation.service';
import { Simulation, LoanResults } from '../../../core/domain/models/simulation.model';

@Component({
  selector: 'app-schedule',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './schedule.html',
  styleUrls: ['./schedule.css']
})
export class ScheduleComponent implements OnInit {
  simulation: Simulation | null = null;
  results: LoanResults | null = null;
  clientName: string = '';
  clientLastName: string = '';
  clientDni: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private simulationService: SimulationService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadSimulation(id);
    }
  }

  loadSimulation(id: string): void {
    const sim = this.simulationService.getSimulationById(id);
    if (sim) {
      this.simulation = sim;
      this.results = this.simulationService.calculateSimulation(sim);
    }
  }

  downloadSchedule(): void {
    alert('Descargando cronograma...');
    // Implementar descarga de PDF/Excel
  }

  getCurrencySymbol(): string {
    return this.simulation?.currency === 'PEN' ? 'S/' : '$';
  }
}
