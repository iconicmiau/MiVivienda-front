export interface Simulation {
  id?: string;
  propertyPrice: number;
  initialPayment: number;
  currency: 'PEN' | 'USD';
  interestRate: number;
  rateType: 'TEA' | 'TNA';
  capitalization?: string;
  term: number;
  termType: 'years' | 'months';
  gracePeriod?: {
    type: 'total' | 'partial';
    duration: number;
    durationType: 'months' | 'years';
  };
  paymentPeriod: 'monthly' | 'quarterly';
  systemType: 'french-due' | 'french-real';
  bonus?: {
    applicable: boolean;
    type: string;
    amount: number;
    percentage: number;
  };
  additionalCosts?: Array<{
    type: string;
    amount: number;
  }>;
  monthlyIncome?: number;
  calculatedAt?: Date;
  showMonthlyBreakdown?: boolean;
}

export interface LoanSummary {
  financedAmount: number;
  monthlyPayment: number;
  totalInterest: number;
  tcea: number;
  totalToPay: number;
  van?: number;
  tir?: number;
}

export interface PaymentScheduleItem {
  period: number;
  date: Date;
  initialBalance: number;
  interest: number;
  amortization: number;
  insurance?: number;
  propertyInsurance?: number;
  totalPayment: number;
  finalBalance: number;
}

export interface LoanResults {
  summary: LoanSummary;
  schedule: PaymentScheduleItem[];
  balanceEvolution: Array<{ month: number; balance: number }>;
  paymentComposition: {
    interest: number;
    amortization: number;
  };
}

