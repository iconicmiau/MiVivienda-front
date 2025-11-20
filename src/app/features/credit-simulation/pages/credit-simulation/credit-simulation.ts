import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Simulation, LoanSummary } from '../../../../core/domain/models/simulation.model';
import { SimulationService } from '../../../../core/services/simulation.service';

@Component({
  selector: 'app-credit-simulation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './credit-simulation.html',
  styleUrls: ['./credit-simulation.css']
})
export class CreditSimulationComponent {
  simulation: Simulation = {
    propertyPrice: 250000,
    initialPayment: 50000,
    currency: 'PEN',
    interestRate: 8.50,
    rateType: 'TEA',
    term: 15,
    termType: 'years',
    paymentPeriod: 'monthly',
    systemType: 'french-due',
    bonus: {
      applicable: false,
      type: '',
      amount: 0,
      percentage: 0
    }
  };

  loanSummary: LoanSummary | null = null;
  showBonusMessage = false;

  bonuses = [
    { id: 'bono-buen-pagador', name: 'Bono Buen Pagador - 3%', percentage: 3 },
    { id: 'bono-techo-propio', name: 'Bono Techo Propio', percentage: 5 }
  ];

  constructor(
    private simulationService: SimulationService,
    private router: Router
  ) {
    this.calculateLoan();
  }

  consultBonus(): void {
    // Simular consulta de bono
    if (this.simulation.monthlyIncome && this.simulation.monthlyIncome > 3000) {
      this.simulation.bonus = {
        applicable: true,
        type: 'bono-buen-pagador',
        amount: this.simulation.propertyPrice * 0.03,
        percentage: 3
      };
      this.showBonusMessage = true;
    } else {
      this.simulation.bonus = {
        applicable: false,
        type: '',
        amount: 0,
        percentage: 0
      };
      this.showBonusMessage = false;
    }
    this.calculateLoan();
  }

  onBonusChange(): void {
    if (!this.simulation.bonus) {
      this.simulation.bonus = {
        applicable: false,
        type: '',
        amount: 0,
        percentage: 0
      };
    }
    
    if (this.simulation.bonus.type) {
      const selectedBonus = this.bonuses.find(b => b.id === this.simulation.bonus!.type);
      if (selectedBonus) {
        this.simulation.bonus.applicable = true;
        this.simulation.bonus.percentage = selectedBonus.percentage;
        this.simulation.bonus.amount = this.simulation.propertyPrice * (selectedBonus.percentage / 100);
        this.showBonusMessage = true;
      }
    } else {
      this.simulation.bonus.applicable = false;
      this.simulation.bonus.amount = 0;
      this.simulation.bonus.percentage = 0;
      this.showBonusMessage = false;
    }
    this.calculateLoan();
  }

  onGracePeriodChange(value: string): void {
    if (value === '') {
      this.simulation.gracePeriod = undefined;
    } else {
      if (!this.simulation.gracePeriod) {
        this.simulation.gracePeriod = {
          type: value as 'total' | 'partial',
          duration: 0,
          durationType: 'months'
        };
      } else {
        this.simulation.gracePeriod.type = value as 'total' | 'partial';
      }
    }
    this.calculateLoan();
  }

  calculateLoan(): void {
    const results = this.simulationService.calculateSimulation(this.simulation);
    this.loanSummary = results.summary;
  }

  viewSchedule(): void {
    const results = this.simulationService.calculateSimulation(this.simulation);
    const simulationId = this.simulationService.saveSimulation(this.simulation);
    this.router.navigate(['/loan-results', simulationId]);
  }

  saveSimulation(): void {
    this.simulationService.saveSimulation(this.simulation);
    alert('Simulación guardada exitosamente');
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }
}

