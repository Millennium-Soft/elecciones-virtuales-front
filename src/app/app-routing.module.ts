import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { OfflineTestComponent } from './components/offline-test/offline-test.component';

import { CandidateDashboardComponent } from './components/candidate-dashboard/candidate-dashboard.component';
import { ElectionStatsComponent } from './components/election-stats/election-stats.component';
import { ElectionReportComponent } from './components/election-report/election-report.component';
import { BallotDesignComponent } from './components/ballot-design/ballot-design.component';
import { LoginComponent } from './components/login/login.component';
import { AuthGuard } from './guard/auth.guard';

const routes: Routes = [
  // PÚBLICO
  { path: 'tarjeton', component: BallotDesignComponent },
  { path: 'estadisticas', component: ElectionStatsComponent },
  { path: 'login', component: LoginComponent },

  // PRIVADO (PROTEGIDO)
  {
    path: 'dashboard',
    component: CandidateDashboardComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'reporte',
    component: ElectionReportComponent,
    canActivate: [AuthGuard],
  },

  // Prueba de persistencia offline
  { path: 'offline-test', component: OfflineTestComponent },

  //REDIRECCIONAMIENTO
  { path: '', pathMatch: 'full', redirectTo: '/tarjeton' },
  { path: '**', pathMatch: 'full', redirectTo: '/tarjeton' },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      useHash: true,
      onSameUrlNavigation: 'reload',
    }),
  ],
  exports: [RouterModule],
})
export class AppRoutingModule {}
