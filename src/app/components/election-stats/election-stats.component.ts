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
  participationChart: any;

  stats = {
    totalVotos: 0,
    participacion: 0,
    blancos: 0,
    censoElectoral: 1200, // Valor base para demo
  };

  listadoPersoneria: any[] = [];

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
    this.subs.add(s1);
    this.subs.add(s2);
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
    const votosPersoneria = this.votos.filter((v) => v.cargo === 'Personería');
    this.stats.totalVotos = votosPersoneria.length;
    this.stats.blancos = votosPersoneria.filter(
      (v) => v.candidatoId === 'blanco',
    ).length;
    this.stats.participacion =
      (this.stats.totalVotos / this.stats.censoElectoral) * 100;

    // Preparar listado para la UI
    const candidatosPers = this.candidatos.filter(
      (c) => c.cargo === 'Personería',
    );
    this.listadoPersoneria = candidatosPers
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

    if (this.personeriaChart) {
      this.updateCharts();
    }
  }

  initCharts(): void {
    const ctxBar = document.getElementById(
      'personeriaChart',
    ) as HTMLCanvasElement;
    if (ctxBar) {
      this.personeriaChart = new Chart(ctxBar, {
        type: 'bar',
        data: {
          labels: [],
          datasets: [
            {
              label: 'Votos',
              data: [],
              backgroundColor: ['#D91E1E', '#1C618C', '#FFD600', '#64748b'],
              borderRadius: 8,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
        },
      });
    }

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
              backgroundColor: ['#D91E1E', '#f1f5f9'],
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

  updateCharts() {
    if (!this.personeriaChart) return;

    // Update Personería Bar Chart
    const labels = this.listadoPersoneria.map(
      (c) => c.nombreCompleto.split(' ')[0],
    );
    labels.push('Blanco');

    const data = this.listadoPersoneria.map((c) => c.votos);
    data.push(this.stats.blancos);

    this.personeriaChart.data.labels = labels;
    this.personeriaChart.data.datasets[0].data = data;
    this.personeriaChart.update();

    // Update Participation Donut
    if (this.participationChart) {
      this.participationChart.data.datasets[0].data = [
        this.stats.totalVotos,
        this.stats.censoElectoral - this.stats.totalVotos,
      ];
      this.participationChart.update();
    }
  }
}
