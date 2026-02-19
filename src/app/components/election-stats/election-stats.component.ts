import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { Chart, registerables } from 'chart.js';
import {
  LocalDbService,
  Candidato,
  Voto,
} from '../../services/local-db.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-election-stats',
  templateUrl: './election-stats.component.html',
  styleUrls: ['./election-stats.component.css'],
})
export class ElectionStatsComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  private subs = new Subscription();
  candidatos: Candidato[] = [];
  votos: Voto[] = [];

  personeriaChart: any;
  contraloriaChart: any;
  participationChart: any;

  stats = {
    totalVotos: 0,
    participacion: 0,
    blancosPersoneria: 0,
    blancosContraloria: 0,
    censoElectoral: 1200,
  };

  listadoPersoneria: any[] = [];
  listadoContraloria: any[] = [];

  constructor(private dbService: LocalDbService) {
    Chart.register(...registerables);
  }

  ngOnInit(): void {
    const s1 = this.dbService.getCandidatos$().subscribe((data) => {
      this.candidatos = data;
      this.procesarDatos();
    });
    const s2 = this.dbService.getVotos$().subscribe((data) => {
      this.votos = data;
      this.procesarDatos();
    });
    const s3 = this.dbService.getConfig$().subscribe((cfg) => {
      if (cfg) {
        this.stats.censoElectoral = cfg.censoElectoral;
        this.procesarDatos();
      }
    });

    this.subs.add(s1);
    this.subs.add(s2);
    this.subs.add(s3);
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  ngAfterViewInit(): void {
    this.initCharts();
  }

  toggleDarkMode() {
    document.documentElement.classList.toggle('dark');
  }

  procesarDatos() {
    // Votos por cargo
    const votosPersoneria = this.votos.filter((v) => v.cargo === 'Personería');
    const votosContraloria = this.votos.filter(
      (v) => v.cargo === 'Contraloría',
    );

    // Stats generales (basadas en Personería como marcador de estudiante que ya votó)
    this.stats.totalVotos = votosPersoneria.length;
    this.stats.blancosPersoneria = votosPersoneria.filter(
      (v) => v.candidatoId === 'blanco',
    ).length;
    this.stats.blancosContraloria = votosContraloria.filter(
      (v) => v.candidatoId === 'blanco',
    ).length;

    this.stats.participacion =
      this.stats.censoElectoral > 0
        ? (this.stats.totalVotos / this.stats.censoElectoral) * 100
        : 0;

    // Listado Personería
    this.listadoPersoneria = this.candidatos
      .filter((c) => c.cargo === 'Personería')
      .map((c) => {
        const count = votosPersoneria.filter(
          (v) => v.candidatoId === c.id,
        ).length;
        return {
          ...c,
          votos: count,
          porcentaje:
            this.stats.totalVotos > 0
              ? (count / this.stats.totalVotos) * 100
              : 0,
        };
      })
      .sort((a, b) => b.votos - a.votos);

    // Listado Contraloría
    this.listadoContraloria = this.candidatos
      .filter((c) => c.cargo === 'Contraloría')
      .map((c) => {
        const count = votosContraloria.filter(
          (v) => v.candidatoId === c.id,
        ).length;
        return {
          ...c,
          votos: count,
          porcentaje:
            votosContraloria.length > 0
              ? (count / votosContraloria.length) * 100
              : 0,
        };
      })
      .sort((a, b) => b.votos - a.votos);

    if (this.personeriaChart) {
      this.updateCharts();
    }
  }

  initCharts(): void {
    // Chart Personería
    const ctxPersoneria = document.getElementById(
      'personeriaChart',
    ) as HTMLCanvasElement;
    if (ctxPersoneria) {
      this.personeriaChart = this.createBarChart(ctxPersoneria, '#D91E1E');
    }

    // Chart Contraloría
    const ctxContraloria = document.getElementById(
      'contraloriaChart',
    ) as HTMLCanvasElement;
    if (ctxContraloria) {
      this.contraloriaChart = this.createBarChart(ctxContraloria, '#00843D');
    }

    // Chart Participación
    const ctxDonut = document.getElementById(
      'participationChart',
    ) as HTMLCanvasElement;
    if (ctxDonut) {
      this.participationChart = new Chart(ctxDonut, {
        type: 'doughnut',
        data: {
          labels: ['Votaron', 'Pendientes'],
          datasets: [
            {
              data: [0, 100],
              backgroundColor: ['#1C618C', '#f1f5f9'],
              borderWidth: 0,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '75%',
          plugins: { legend: { position: 'bottom' } },
        },
      });
    }

    this.updateCharts();
  }

  private createBarChart(ctx: HTMLCanvasElement, color: string) {
    return new Chart(ctx, {
      type: 'bar',
      data: {
        labels: [],
        datasets: [
          { label: 'Votos', data: [], backgroundColor: color, borderRadius: 8 },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
      },
    });
  }

  updateCharts() {
    // Update Personería
    if (this.personeriaChart) {
      const labels = this.listadoPersoneria.map(
        (c) => c.nombreCompleto.split(' ')[0],
      );
      labels.push('Blanco');
      const data = this.listadoPersoneria.map((c) => c.votos);
      data.push(this.stats.blancosPersoneria);
      this.personeriaChart.data.labels = labels;
      this.personeriaChart.data.datasets[0].data = data;
      this.personeriaChart.update();
    }

    // Update Contraloría
    if (this.contraloriaChart) {
      const labels = this.listadoContraloria.map(
        (c) => c.nombreCompleto.split(' ')[0],
      );
      labels.push('Blanco');
      const data = this.listadoContraloria.map((c) => c.votos);
      data.push(this.stats.blancosContraloria);
      this.contraloriaChart.data.labels = labels;
      this.contraloriaChart.data.datasets[0].data = data;
      this.contraloriaChart.update();
    }

    // Update Participation
    if (this.participationChart) {
      this.participationChart.data.datasets[0].data = [
        this.stats.totalVotos,
        Math.max(0, this.stats.censoElectoral - this.stats.totalVotos),
      ];
      this.participationChart.update();
    }
  }
}
