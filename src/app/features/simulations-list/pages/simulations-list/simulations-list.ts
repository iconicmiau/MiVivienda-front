import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SimulationService } from '../../../../core/services/simulation.service';
import { Simulation } from '../../../../core/domain/models/simulation.model';

@Component({
  selector: 'app-simulations-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './simulations-list.html',
  styleUrls: ['./simulations-list.css']
})
export class SimulationsListComponent implements OnInit {
  simulations: Simulation[] = [];
  currentPage = 1;
  itemsPerPage = 4;
  totalPages = 1;

  constructor(
    private simulationService: SimulationService,
    public router: Router
  ) {}

  ngOnInit(): void {
    this.loadSimulations();
  }

  loadSimulations(): void {
    this.simulations = this.simulationService.getSimulations();
    this.totalPages = Math.ceil(this.simulations.length / this.itemsPerPage) || 1;
  }

  loadSimulation(simulation: Simulation): void {
    if (simulation.id) {
      this.router.navigate(['/loan-results', simulation.id]);
    }
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  getPaginatedSimulations(): Simulation[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return this.simulations.slice(start, end);
  }

  getCurrencySymbol(currency: string): string {
    return currency === 'PEN' ? 'S/' : '$';
  }

  getPageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }
}

