import { Injectable } from '@angular/core';
import { Simulation, LoanResults } from '../domain/models/simulation.model';
import { LoanCalculationService } from './loan-calculation.service';

@Injectable({
  providedIn: 'root'
})
export class SimulationService {
  private simulations: Simulation[] = [];

  constructor(private calculationService: LoanCalculationService) {
    this.loadSimulations();
  }

  saveSimulation(simulation: Simulation): string {
    const id = Date.now().toString();
    simulation.id = id;
    simulation.calculatedAt = new Date();
    this.simulations.push(simulation);
    this.saveSimulations();
    return id;
  }

  getSimulations(): Simulation[] {
    return this.simulations;
  }

  getSimulationById(id: string): Simulation | undefined {
    return this.simulations.find(s => s.id === id);
  }

  calculateSimulation(simulation: Simulation): LoanResults {
    return this.calculationService.calculateLoan(simulation);
  }

  private saveSimulations(): void {
    localStorage.setItem('simulations', JSON.stringify(this.simulations));
  }

  private loadSimulations(): void {
    const saved = localStorage.getItem('simulations');
    if (saved) {
      this.simulations = JSON.parse(saved);
    }
  }
}

