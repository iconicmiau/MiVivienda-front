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
    const storedSimulation: Simulation = {
      ...simulation,
      id,
      calculatedAt: new Date(),
      bonus: simulation.bonus ? { ...simulation.bonus } : undefined,
      gracePeriod: simulation.gracePeriod ? { ...simulation.gracePeriod } : undefined,
      additionalCosts: simulation.additionalCosts
        ? simulation.additionalCosts.map(cost => ({ ...cost }))
        : undefined
    };

    this.simulations = [...this.simulations, storedSimulation];
    this.saveSimulations();
    return id;
  }

  getSimulations(): Simulation[] {
    return [...this.simulations];
  }

  getRecentSimulations(limit = 5): Simulation[] {
    return [...this.simulations]
      .sort((a, b) => {
        const aDate = a.calculatedAt ? new Date(a.calculatedAt).getTime() : 0;
        const bDate = b.calculatedAt ? new Date(b.calculatedAt).getTime() : 0;
        return bDate - aDate;
      })
      .slice(0, limit);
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
      this.simulations = JSON.parse(saved).map((item: Simulation) => ({
        ...item,
        calculatedAt: item.calculatedAt ? new Date(item.calculatedAt) : undefined
      }));
    }
  }
}
