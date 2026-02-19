import { Component, OnInit } from '@angular/core';
import {
  LocalDbService,
  Candidato,
  Voto,
} from '../../services/local-db.service';

import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
(pdfMake as any).vfs = pdfFonts.pdfMake.vfs;

@Component({
  selector: 'app-election-report',
  templateUrl: './election-report.component.html',
  styleUrls: ['./election-report.component.css'],
})
export class ElectionReportComponent implements OnInit {
  candidatosPersoneria: any[] = [];
  candidatosContraloria: any[] = [];
  votos: Voto[] = [];
  anioActual = new Date().getFullYear();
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

        // Personería
        const votosPers = vts.filter((v) => v.cargo === 'Personería');
        this.stats.totalVotos = votosPers.length;
        this.candidatosPersoneria = this.procesarCargo(
          cands,
          votosPers,
          'Personería',
        );

        // Contraloría
        const votosCont = vts.filter((v) => v.cargo === 'Contraloría');
        this.candidatosContraloria = this.procesarCargo(
          cands,
          votosCont,
          'Contraloría',
        );
      });
    });

    this.dbService.getConfig$().subscribe((cfg) => {
      if (cfg) {
        this.stats.censoElectoral = cfg.censoElectoral;
      }
    });
  }

  private procesarCargo(
    allCands: Candidato[],
    cargoVotos: Voto[],
    cargoNombre: string,
  ) {
    const totalCargo = cargoVotos.length;
    const cands = allCands
      .filter((c) => c.cargo === cargoNombre)
      .map((c) => {
        const count = cargoVotos.filter((v) => v.candidatoId === c.id).length;
        return {
          ...c,
          votos: count,
          porcentaje: totalCargo > 0 ? (count / totalCargo) * 100 : 0,
        };
      })
      .sort((a, b) => b.votos - a.votos);

    // Agregar fila de Blanco
    const votosBlanco = cargoVotos.filter(
      (v) => v.candidatoId === 'blanco',
    ).length;
    cands.push({
      nombreCompleto: 'VOTO EN BLANCO',
      numeroLista: 0,
      votos: votosBlanco,
      porcentaje: totalCargo > 0 ? (votosBlanco / totalCargo) * 100 : 0,
    } as any);

    return cands;
  }

  generatePDF() {
    const documentDefinition: any = {
      content: [
        {
          text: 'INSTITUCIÓN EDUCATIVA JESÚS MARÍA AGUIRRE CHARRY',
          style: 'header',
        },
        {
          text: `ELECCIONES ESTUDIANTILES ${this.anioActual}`,
          style: 'subheader',
        },
        {
          text: `ACTA OFICIAL DE RESULTADOS No. 001-${this.anioActual}`,
          style: 'actaTitle',
        },

        {
          columns: [
            {
              stack: [
                {
                  text: [
                    { text: 'FECHA DE EMISIÓN: ', style: 'label' },
                    { text: this.stats.fechaActual, style: 'value' },
                  ],
                },
                {
                  text: [
                    { text: 'HORA DE CIERRE: ', style: 'label' },
                    { text: this.stats.horaActual, style: 'value' },
                  ],
                },
              ],
            },
            {
              stack: [
                {
                  text: [
                    { text: 'CENSO ELECTORAL: ', style: 'label' },
                    {
                      text: `${this.stats.censoElectoral} ESTUDIANTES`,
                      style: 'value',
                    },
                  ],
                },
                {
                  text: [
                    { text: 'VOTOS TOTALES: ', style: 'label' },
                    { text: this.stats.totalVotos.toString(), style: 'value' },
                  ],
                },
              ],
            },
          ],
          margin: [0, 10],
        },

        // PERSONERÍA
        { text: 'RESULTADOS OFICIALES: PERSONERÍA', style: 'sectionHeaderRed' },
        this.createTable(this.candidatosPersoneria),

        // CONTRALORÍA
        {
          text: 'RESULTADOS OFICIALES: CONTRALORÍA',
          style: 'sectionHeaderGreen',
          margin: [0, 20, 0, 10],
        },
        this.createTable(this.candidatosContraloria),

        // Firmas
        {
          columns: [
            this.createSignature('RECTOR(A)', 'Representante Legal'),
            this.createSignature('JURADO DE VOTACIÓN', 'Presidente de Mesa'),
          ],
          margin: [0, 40],
        },

        {
          text: 'DOCUMENTO GENERADO POR PLATAFORMA MILLENNIUM SOFT - SISTEMA ESCRUTINIO OFFLINE V1.0',
          style: 'footer',
          alignment: 'center',
          margin: [0, 20, 0, 0],
        },
      ],
      styles: {
        header: {
          fontSize: 16,
          bold: true,
          alignment: 'center',
          color: '#1e293b',
        },
        subheader: {
          fontSize: 12,
          alignment: 'center',
          color: '#64748b',
          characterSpacing: 1,
        },
        actaTitle: {
          fontSize: 10,
          bold: true,
          alignment: 'center',
          background: '#f1f5f9',
          margin: [0, 10, 0, 10],
        },
        sectionHeaderRed: { fontSize: 11, bold: true, color: '#D91E1E' },
        sectionHeaderGreen: { fontSize: 11, bold: true, color: '#00843D' },
        tableHeader: {
          bold: true,
          fontSize: 10,
          color: '#475569',
          fillColor: '#f8fafc',
        },
        label: { fontSize: 9, bold: true, color: '#94a3b8' },
        value: { fontSize: 9, color: '#1e293b' },
        footer: { fontSize: 7, color: '#94a3b8', characterSpacing: 2 },
      },
      defaultStyle: { font: 'Roboto' },
    };

    pdfMake
      .createPdf(documentDefinition)
      .download(`Acta_Escrutinio_${this.anioActual}.pdf`);
  }

  private createTable(data: any[]) {
    return {
      table: {
        headerRows: 1,
        widths: ['*', 'auto', 'auto', 'auto'],
        body: [
          [
            { text: 'CANDIDATO / OPCIÓN', style: 'tableHeader' },
            { text: 'NÚMERO', style: 'tableHeader', alignment: 'center' },
            { text: 'VOTOS', style: 'tableHeader', alignment: 'center' },
            { text: 'PORCENTAJE', style: 'tableHeader', alignment: 'right' },
          ],
          ...data.map((c) => [
            { text: c.nombreCompleto.toUpperCase(), fontSize: 9 },
            {
              text: c.numeroLista === 0 ? 'N/A' : c.numeroLista.toString(),
              alignment: 'center',
            },
            { text: c.votos.toString(), alignment: 'center' },
            {
              text: `${c.porcentaje.toFixed(1)}%`,
              alignment: 'right',
              bold: true,
            },
          ]),
        ],
      },
      layout: 'lightHorizontalLines',
    };
  }

  private createSignature(role: string, title: string) {
    return {
      stack: [
        { text: '', margin: [0, 30] },
        {
          canvas: [
            { type: 'line', x1: 0, y1: 0, x2: 150, y2: 0, lineWidth: 1 },
          ],
        },
        { text: role, bold: true, margin: [0, 5], fontSize: 10 },
        { text: title, fontSize: 8, color: '#64748b' },
      ],
      alignment: 'center',
    };
  }
}
