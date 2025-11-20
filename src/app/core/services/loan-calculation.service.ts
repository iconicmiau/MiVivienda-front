import { Injectable } from '@angular/core';
import { Simulation, LoanSummary, PaymentScheduleItem, LoanResults } from '../domain/models/simulation.model';

@Injectable({
  providedIn: 'root'
})
export class LoanCalculationService {
  
  calculateLoan(simulation: Simulation): LoanResults {
    const financedAmount = this.calculateFinancedAmount(simulation);
    const monthlyRate = this.calculateMonthlyRate(simulation);
    const numberOfPayments = this.calculateNumberOfPayments(simulation);
    const monthlyPayment = this.calculateMonthlyPayment(financedAmount, monthlyRate, numberOfPayments);
    
    const schedule = this.generateSchedule(simulation, financedAmount, monthlyRate, monthlyPayment, numberOfPayments);
    const totalInterest = schedule.reduce((sum, item) => sum + item.interest, 0);
    
    const summary: LoanSummary = {
      financedAmount,
      monthlyPayment,
      totalInterest,
      tcea: this.calculateTCEA(simulation, monthlyRate),
      totalToPay: financedAmount + totalInterest,
      van: this.calculateVAN(simulation, schedule),
      tir: this.calculateTIR(simulation, schedule)
    };

    const balanceEvolution = schedule.map((item, index) => ({
      month: index,
      balance: item.finalBalance
    }));

    const paymentComposition = {
      interest: totalInterest,
      amortization: financedAmount
    };

    return {
      summary,
      schedule,
      balanceEvolution,
      paymentComposition
    };
  }

  private calculateFinancedAmount(simulation: Simulation): number {
    let amount = simulation.propertyPrice - simulation.initialPayment;
    if (simulation.bonus?.applicable && simulation.bonus.amount) {
      amount -= simulation.bonus.amount;
    }
    return Math.max(0, amount);
  }

  private calculateMonthlyRate(simulation: Simulation): number {
    let annualRate = simulation.interestRate / 100;
    
    if (simulation.rateType === 'TNA') {
      // Convertir TNA a TEA según capitalización
      const periodsPerYear = this.getCapitalizationPeriods(simulation.capitalization || 'monthly');
      annualRate = Math.pow(1 + annualRate / periodsPerYear, periodsPerYear) - 1;
    }
    
    // Convertir TEA a tasa mensual
    return Math.pow(1 + annualRate, 1/12) - 1;
  }

  private getCapitalizationPeriods(capitalization: string): number {
    const map: { [key: string]: number } = {
      'daily': 360,
      'monthly': 12,
      'quarterly': 4,
      'semiannual': 2,
      'annual': 1
    };
    return map[capitalization] || 12;
  }

  private calculateNumberOfPayments(simulation: Simulation): number {
    if (simulation.termType === 'years') {
      return simulation.term * 12;
    }
    return simulation.term;
  }

  private calculateMonthlyPayment(principal: number, monthlyRate: number, numberOfPayments: number): number {
    if (monthlyRate === 0) {
      return principal / numberOfPayments;
    }
    return principal * (monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) / 
           (Math.pow(1 + monthlyRate, numberOfPayments) - 1);
  }

  private generateSchedule(
    simulation: Simulation,
    principal: number,
    monthlyRate: number,
    monthlyPayment: number,
    numberOfPayments: number
  ): PaymentScheduleItem[] {
    const schedule: PaymentScheduleItem[] = [];
    let balance = principal;
    const gracePeriodMonths = this.getGracePeriodMonths(simulation);
    const currentDate = new Date();

    for (let i = 0; i < numberOfPayments; i++) {
      const date = new Date(currentDate);
      date.setMonth(date.getMonth() + i + 1);

      let interest = 0;
      let amortization = 0;
      let totalPayment = 0;

      if (i < gracePeriodMonths) {
        if (simulation.gracePeriod?.type === 'total') {
          interest = 0;
          amortization = 0;
          totalPayment = 0;
        } else {
          interest = balance * monthlyRate;
          amortization = 0;
          totalPayment = interest;
        }
      } else {
        interest = balance * monthlyRate;
        amortization = monthlyPayment - interest;
        totalPayment = monthlyPayment;
      }

      balance = balance - amortization;

      schedule.push({
        period: i + 1,
        date,
        initialBalance: i === 0 ? principal : schedule[i - 1].finalBalance,
        interest,
        amortization,
        totalPayment,
        finalBalance: balance
      });
    }

    return schedule;
  }

  private getGracePeriodMonths(simulation: Simulation): number {
    if (!simulation.gracePeriod) return 0;
    if (simulation.gracePeriod.durationType === 'years') {
      return simulation.gracePeriod.duration * 12;
    }
    return simulation.gracePeriod.duration;
  }

  private calculateTCEA(simulation: Simulation, monthlyRate: number): number {
    const annualRate = Math.pow(1 + monthlyRate, 12) - 1;
    return annualRate * 100;
  }

  private calculateVAN(simulation: Simulation, schedule: PaymentScheduleItem[]): number {
    const discountRate = 0.10; // 10% por defecto
    let van = -simulation.propertyPrice + simulation.initialPayment;
    
    schedule.forEach(item => {
      const discountFactor = Math.pow(1 + discountRate / 12, item.period);
      van += item.totalPayment / discountFactor;
    });

    return van;
  }

  private calculateTIR(simulation: Simulation, schedule: PaymentScheduleItem[]): number {
    // Cálculo simplificado de TIR usando método de Newton-Raphson
    let tir = 0.01;
    const maxIterations = 100;
    const tolerance = 0.0001;

    for (let i = 0; i < maxIterations; i++) {
      let npv = -simulation.propertyPrice + simulation.initialPayment;
      
      schedule.forEach(item => {
        const discountFactor = Math.pow(1 + tir, item.period / 12);
        npv += item.totalPayment / discountFactor;
      });

      if (Math.abs(npv) < tolerance) break;

      // Derivada aproximada
      let npvDerivative = 0;
      schedule.forEach(item => {
        const discountFactor = Math.pow(1 + tir, item.period / 12);
        npvDerivative -= (item.period / 12) * item.totalPayment / (discountFactor * (1 + tir));
      });

      tir = tir - npv / npvDerivative;
      tir = Math.max(0.001, Math.min(0.5, tir)); // Limitar entre 0.1% y 50%
    }

    return tir * 100;
  }
}

