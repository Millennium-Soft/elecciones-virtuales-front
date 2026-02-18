import { Component, OnInit } from '@angular/core';
import {
  LocalDbService,
  Candidato,
  Voto,
} from '../../services/local-db.service';

@Component({
  selector: 'app-election-report',
  templateUrl: './election-report.component.html',
  styleUrls: ['./election-report.component.css'],
})
export class ElectionReportComponent implements OnInit {
  candidatosPersoneria: any[] = [];
  votos: Voto[] = [];
  stats = {
    totalVotos: 0,
    censoElectoral: 1200,
    fechaActual: new Date().toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
    horaActual: new Date().toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
    }),
  };

  constructor(private dbService: LocalDbService) {}

  ngOnInit(): void {
    this.dbService.getCandidatos$().subscribe((cands) => {
      this.dbService.getVotos$().subscribe((vts) => {
        this.votos = vts;
        const votosPers = vts.filter((v) => v.cargo === 'Personería');
        this.stats.totalVotos = votosPers.length;

        this.candidatosPersoneria = cands
          .filter((c) => c.cargo === 'Personería')
          .map((c) => {
            const count = votosPers.filter(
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
      });
    });
  }
}
