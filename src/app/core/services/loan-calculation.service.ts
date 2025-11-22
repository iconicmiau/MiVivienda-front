import { Injectable } from '@angular/core';
import { Simulation, LoanSummary, PaymentScheduleItem, LoanResults } from '../domain/models/simulation.model';

@Injectable({
  providedIn: 'root'
})
export class LoanCalculationService {
  calculateLoan(simulation: Simulation): LoanResults {
    const paymentsPerYear = this.getPaymentsPerYear(simulation.paymentPeriod);
    const periodMonths = this.getPeriodMonths(simulation.paymentPeriod);
    const financedAmount = this.calculateFinancedAmount(simulation);
    const periodicRate = this.calculatePeriodicRate(simulation, paymentsPerYear);
    const numberOfPayments = this.calculateNumberOfPayments(simulation, paymentsPerYear, periodMonths);

    if (financedAmount <= 0 || numberOfPayments <= 0) {
      return this.buildEmptyResult(financedAmount);
    }

    const periodicPayment = this.calculatePeriodicPayment(financedAmount, periodicRate, numberOfPayments);

    const schedule = this.generateSchedule(
      simulation,
      financedAmount,
      periodicRate,
      periodicPayment,
      numberOfPayments,
      periodMonths
    );
    const totalInterest = schedule.reduce((sum, item) => sum + item.interest, 0);

    const summary: LoanSummary = {
      financedAmount,
      monthlyPayment: periodicPayment,
      totalInterest,
      tcea: this.calculateTCEA(periodicRate, paymentsPerYear),
      totalToPay: financedAmount + totalInterest,
      van: this.calculateVAN(simulation, schedule, paymentsPerYear),
      tir: this.calculateTIR(simulation, schedule, paymentsPerYear)
    };

    const balanceEvolution = schedule.map((item, index) => ({
      month: (index + 1) * periodMonths,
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

  private buildEmptyResult(financedAmount: number): LoanResults {
    return {
      summary: {
        financedAmount,
        monthlyPayment: 0,
        totalInterest: 0,
        tcea: 0,
        totalToPay: financedAmount,
        van: 0,
        tir: 0
      },
      schedule: [],
      balanceEvolution: [],
      paymentComposition: {
        interest: 0,
        amortization: financedAmount
      }
    };
  }

  private calculateFinancedAmount(simulation: Simulation): number {
    const price = Number(simulation.propertyPrice) || 0;
    const initial = Number(simulation.initialPayment) || 0;

    let amount = price - initial;
    if (simulation.bonus?.applicable && simulation.bonus.amount) {
      amount -= simulation.bonus.amount;
    }
    return Math.max(0, amount);
  }

  private calculatePeriodicRate(simulation: Simulation, paymentsPerYear: number): number {
    let annualRate = (Number(simulation.interestRate) || 0) / 100;

    if (simulation.rateType === 'TNA') {
      const periodsPerYear = this.getCapitalizationPeriods(simulation.capitalization || 'monthly');
      annualRate = Math.pow(1 + annualRate / periodsPerYear, periodsPerYear) - 1;
    }

    return Math.pow(1 + annualRate, 1 / paymentsPerYear) - 1;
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

  private getPaymentsPerYear(paymentPeriod: Simulation['paymentPeriod']): number {
    return paymentPeriod === 'quarterly' ? 4 : 12;
  }

  private getPeriodMonths(paymentPeriod: Simulation['paymentPeriod']): number {
    return paymentPeriod === 'quarterly' ? 3 : 1;
  }

  private calculateNumberOfPayments(simulation: Simulation, paymentsPerYear: number, periodMonths: number): number {
    const term = Number(simulation.term) || 0;
    if (simulation.termType === 'years') {
      return Math.max(0, Math.round(term * paymentsPerYear));
    }
    return Math.max(0, Math.ceil(term / periodMonths));
  }

  private calculatePeriodicPayment(principal: number, periodicRate: number, numberOfPayments: number): number {
    if (periodicRate === 0) {
      return principal / numberOfPayments;
    }
    return principal * (periodicRate * Math.pow(1 + periodicRate, numberOfPayments)) /
      (Math.pow(1 + periodicRate, numberOfPayments) - 1);
  }

  private generateSchedule(
    simulation: Simulation,
    principal: number,
    periodicRate: number,
    periodicPayment: number,
    numberOfPayments: number,
    periodMonths: number
  ): PaymentScheduleItem[] {
    const schedule: PaymentScheduleItem[] = [];
    let balance = principal;
    const gracePeriods = this.getGracePeriods(simulation, periodMonths);
    const currentDate = new Date();

    for (let i = 0; i < numberOfPayments; i++) {
      const date = new Date(currentDate);
      date.setMonth(date.getMonth() + ((i + 1) * periodMonths));

      const initialBalance = balance;
      let interest = 0;
      let amortization = 0;
      let totalPayment = 0;

      if (i < gracePeriods) {
        if (simulation.gracePeriod?.type === 'total') {
          interest = 0;
          amortization = 0;
          totalPayment = 0;
        } else {
          interest = initialBalance * periodicRate;
          amortization = 0;
          totalPayment = interest;
        }
      } else {
        interest = initialBalance * periodicRate;
        amortization = periodicPayment - interest;
        totalPayment = periodicPayment;
      }

      balance = Math.max(0, balance - amortization);

      schedule.push({
        period: i + 1,
        date,
        initialBalance,
        interest,
        amortization,
        totalPayment,
        finalBalance: balance
      });
    }

    return schedule;
  }

  private getGracePeriods(simulation: Simulation, periodMonths: number): number {
    if (!simulation.gracePeriod) return 0;
    const rawMonths = simulation.gracePeriod.durationType === 'years'
      ? Number(simulation.gracePeriod.duration || 0) * 12
      : Number(simulation.gracePeriod.duration || 0);
    return Math.max(0, Math.ceil(rawMonths / periodMonths));
  }

  private calculateTCEA(periodicRate: number, paymentsPerYear: number): number {
    const annualRate = Math.pow(1 + periodicRate, paymentsPerYear) - 1;
    return annualRate * 100;
  }

  private calculateVAN(simulation: Simulation, schedule: PaymentScheduleItem[], paymentsPerYear: number): number {
    const discountRate = 0.10; // 10% anual por defecto
    const ratePerPeriod = Math.pow(1 + discountRate, 1 / paymentsPerYear) - 1;
    const financedAmount = this.calculateFinancedAmount(simulation);
    let van = -financedAmount;

    schedule.forEach(item => {
      const discountFactor = Math.pow(1 + ratePerPeriod, item.period);
      van += item.totalPayment / discountFactor;
    });

    return van;
  }

  private calculateTIR(simulation: Simulation, schedule: PaymentScheduleItem[], paymentsPerYear: number): number {
    // Calculo simplificado de TIR usando metodo de Newton-Raphson
    let tir = 0.01; // tasa por periodo
    const maxIterations = 100;
    const tolerance = 0.0001;
    const financedAmount = this.calculateFinancedAmount(simulation);

    for (let i = 0; i < maxIterations; i++) {
      let npv = -financedAmount;

      schedule.forEach(item => {
        const discountFactor = Math.pow(1 + tir, item.period);
        npv += item.totalPayment / discountFactor;
      });

      if (Math.abs(npv) < tolerance) break;

      let npvDerivative = 0;
      schedule.forEach(item => {
        const discountFactor = Math.pow(1 + tir, item.period);
        npvDerivative -= item.period * item.totalPayment / (discountFactor * (1 + tir));
      });

      if (npvDerivative === 0) {
        break;
      }

      tir = tir - npv / npvDerivative;
      tir = Math.max(0.001, Math.min(0.5, tir)); // limitar entre 0.1% y 50% por periodo
    }

    const annualTir = Math.pow(1 + tir, paymentsPerYear) - 1;
    return annualTir * 100;
  }
}
