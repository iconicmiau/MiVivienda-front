import { Routes } from '@angular/router';
import { LoginComponent } from './auth/pages/login/login';
import { RegisterComponent } from './auth/pages/register/register';
import { DashboardComponent } from './dashboard/pages/dashboard/dashboard';
import { CreditSimulationComponent } from './features/credit-simulation/pages/credit-simulation/credit-simulation';
import { LoanResultsComponent } from './features/loan-results/pages/loan-results/loan-results';
import { SimulationsListComponent } from './features/simulations-list/pages/simulations-list/simulations-list';
import { ScheduleComponent } from './schedule/pages/schedule/schedule';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'credit-simulation', component: CreditSimulationComponent },
  { path: 'loan-results/:id', component: LoanResultsComponent },
  { path: 'simulations-list', component: SimulationsListComponent },
  { path: 'schedule/:id', component: ScheduleComponent },
  { path: '**', redirectTo: 'login' },
];
