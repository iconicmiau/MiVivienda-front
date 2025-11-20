import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { SimulationService } from '../../../../core/services/simulation.service';
import { Simulation, LoanResults } from '../../../../core/domain/models/simulation.model';

@Component({
  selector: 'app-loan-results',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './loan-results.html',
  styleUrls: ['./loan-results.css']
})
export class LoanResultsComponent implements OnInit {
  simulation: Simulation | null = null;
  results: LoanResults | null = null;
  simulationId: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private simulationService: SimulationService
  ) {}

  ngOnInit(): void {
    this.simulationId = this.route.snapshot.paramMap.get('id') || '';
    this.loadSimulation();
  }

  loadSimulation(): void {
    const sim = this.simulationService.getSimulationById(this.simulationId);
    if (sim) {
      this.simulation = sim;
      this.results = this.simulationService.calculateSimulation(sim);
    }
  }

  newSimulation(): void {
    this.router.navigate(['/credit-simulation']);
  }

  downloadExcel(): void {
    alert('Descargando cronograma en Excel...');
  }

  getCurrencySymbol(): string {
    return this.simulation?.currency === 'PEN' ? 'S/' : '$';
  }

  getBalanceChartPoints(): string {
    if (!this.results) return '';
    const points: string[] = [];
    const maxBalance = this.getMaxBalance();
    const totalMonths = this.getTotalMonths();
    const width = 500;
    const height = 200;
    
    this.results.balanceEvolution.forEach((point, index) => {
      const x = 50 + (index / totalMonths) * width;
      const y = 50 + height - (point.balance / maxBalance) * height;
      points.push(`${x},${y}`);
    });
    
    return points.join(' ');
  }

  getBalanceAreaPoints(): string {
    if (!this.results) return '';
    const points = this.getBalanceChartPoints();
    const totalMonths = this.getTotalMonths();
    const width = 500;
    const height = 200;
    
    const startX = 50;
    const startY = 50 + height;
    const endX = 50 + width;
    const endY = 50 + height;
    
    return `${startX},${startY} ${points} ${endX},${endY}`;
  }

  getMaxBalance(): number {
    if (!this.results) return 0;
    return Math.max(...this.results.balanceEvolution.map(b => b.balance));
  }

  getTotalMonths(): number {
    if (!this.results) return 0;
    return this.results.balanceEvolution.length;
  }

  getInterestArcLength(): number {
    if (!this.results) return 0;
    const total = this.results.paymentComposition.interest + this.results.paymentComposition.amortization;
    const percentage = this.results.paymentComposition.interest / total;
    return 502 * percentage;
  }

  getInterestOffset(): number {
    return 0;
  }

  getAmortizationArcLength(): number {
    if (!this.results) return 0;
    const total = this.results.paymentComposition.interest + this.results.paymentComposition.amortization;
    const percentage = this.results.paymentComposition.amortization / total;
    return 502 * percentage;
  }

  getAmortizationOffset(): number {
    if (!this.results) return 0;
    return -this.getInterestArcLength();
  }

  getInterestPercentage(): number {
    if (!this.results) return 0;
    const total = this.results.paymentComposition.interest + this.results.paymentComposition.amortization;
    return (this.results.paymentComposition.interest / total) * 100;
  }

  getAmortizationPercentage(): number {
    if (!this.results) return 0;
    const total = this.results.paymentComposition.interest + this.results.paymentComposition.amortization;
    return (this.results.paymentComposition.amortization / total) * 100;
  }
}

