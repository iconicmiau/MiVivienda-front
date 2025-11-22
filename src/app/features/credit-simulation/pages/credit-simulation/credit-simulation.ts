import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Simulation, LoanSummary, LoanResults } from '../../../../core/domain/models/simulation.model';
import { SimulationService } from '../../../../core/services/simulation.service';

@Component({
  selector: 'app-credit-simulation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './credit-simulation.html',
  styleUrls: ['./credit-simulation.css']
})
export class CreditSimulationComponent implements OnInit {
  simulation: Simulation = {
    propertyPrice: 250000,
    initialPayment: 50000,
    currency: 'PEN',
    interestRate: 8.5,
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
  loanResults: LoanResults | null = null;
  savedSimulations: Simulation[] = [];
  validationError = '';
  showBonusMessage = false;

  bonuses = [
    { id: 'bono-buen-pagador', name: 'Bono Buen Pagador - 3%', percentage: 3 },
    { id: 'bono-techo-propio', name: 'Bono Techo Propio', percentage: 5 }
  ];

  constructor(
    private simulationService: SimulationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.calculateLoan();
    this.loadSavedSimulations();
  }

  consultBonus(): void {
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
    this.validationError = '';
    const results = this.simulationService.calculateSimulation(this.simulation);
    this.loanResults = results;
    this.loanSummary = results.summary;
  }

  viewSchedule(): void {
    if (!this.isValidSimulation()) {
      this.validationError = 'Completa los campos requeridos para simular el credito.';
      return;
    }

    this.calculateLoan();
    const simulationId = this.simulationService.saveSimulation(this.simulation);
    this.loadSavedSimulations();
    this.router.navigate(['/loan-results', simulationId]);
  }

  saveSimulation(): void {
    if (!this.isValidSimulation()) {
      this.validationError = 'Completa los campos requeridos para simular el credito.';
      return;
    }
    this.simulationService.saveSimulation(this.simulation);
    this.loadSavedSimulations();
    alert('Simulacion guardada exitosamente');
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }

  getCurrencySymbol(currency: Simulation['currency'] = this.simulation.currency): string {
    return currency === 'PEN' ? 'S/' : '$';
  }

  openSavedSimulation(simulation: Simulation): void {
    if (simulation.id) {
      this.router.navigate(['/loan-results', simulation.id]);
    }
  }

  private loadSavedSimulations(): void {
    this.savedSimulations = this.simulationService.getRecentSimulations(4);
  }

  private isValidSimulation(): boolean {
    return (
      this.simulation.propertyPrice > 0 &&
      this.simulation.term > 0 &&
      this.simulation.interestRate > 0 &&
      this.simulation.initialPayment >= 0
    );
  }
}
