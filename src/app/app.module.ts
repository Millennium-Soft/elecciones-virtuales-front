import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DatePipe, CommonModule } from '@angular/common';

import { MaterialModules } from './material.modules';

import { MAT_DATE_LOCALE } from '@angular/material/core';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { LOCALE_ID } from '@angular/core';
import { NgxPrintModule } from 'ngx-print';

// Importa el idioma español de date-fns
import { es } from 'date-fns/locale';

// Componentes locales
import { OfflineTestComponent } from './components/offline-test/offline-test.component';
import { CandidateDashboardComponent } from './components/candidate-dashboard/candidate-dashboard.component';
import { ElectionStatsComponent } from './components/election-stats/election-stats.component';
import { BallotDesignComponent } from './components/ballot-design/ballot-design.component';
import { ElectionReportComponent } from './components/election-report/election-report.component';
import { LoginComponent } from './components/login/login.component';

// Registra el idioma español para Angular
registerLocaleData(localeEs);

@NgModule({
  declarations: [
    AppComponent,
    OfflineTestComponent,
    CandidateDashboardComponent,
    ElectionStatsComponent,
    BallotDesignComponent,
    ElectionReportComponent,
    LoginComponent,
  ],
  imports: [
    BrowserModule,
    CommonModule,
    AppRoutingModule,
    BrowserAnimationsModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModules,
    NgxPrintModule,
  ],
  entryComponents: [],
  providers: [
    DatePipe,
    { provide: MAT_DATE_LOCALE, useValue: 'es-ES' },
    { provide: LOCALE_ID, useValue: 'es' },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
