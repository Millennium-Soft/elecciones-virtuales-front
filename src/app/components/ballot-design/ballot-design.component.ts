import { Component, OnInit } from '@angular/core';
import { LocalDbService, Candidato } from '../../services/local-db.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-ballot-design',
  templateUrl: './ballot-design.component.html',
  styleUrls: ['./ballot-design.component.css'],
})
export class BallotDesignComponent implements OnInit {
  candidatosPersoneria: Candidato[] = [];
  candidatosContraloria: Candidato[] = [];
  candidatosConsejo: Candidato[] = [];
  anioActual = new Date().getFullYear();

  // Gestión de etapas de votación
  etapaActual: 'personeria' | 'contraloria' | 'finalizado' = 'personeria';

  constructor(private dbService: LocalDbService) {}

  ngOnInit(): void {
    this.dbService.getCandidatos$().subscribe((data) => {
      this.candidatosPersoneria = data.filter((c) => c.cargo === 'Personería');
      this.candidatosContraloria = data.filter(
        (c) => c.cargo === 'Contraloría',
      );
      this.candidatosConsejo = data.filter((c) => c.cargo === 'Consejo');
    });
  }

  toggleDarkMode() {
    document.documentElement.classList.toggle('dark');
  }

  votar(candidato: Candidato) {
    Swal.fire({
      title: 'Confirmar Voto',
      html: `¿Deseas votar por <b>${candidato.nombreCompleto}</b> para el cargo de ${candidato.cargo}?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#D32F2F',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Sí, registrar voto',
      cancelButtonText: 'Cancelar',
    }).then((result) => {
      if (result.isConfirmed) {
        this.registrarYProgresar(candidato.cargo, candidato.id!);
      }
    });
  }

  votarBlanco(cargo: string) {
    Swal.fire({
      title: 'Confirmar Voto en Blanco',
      text: `¿Deseas registrar tu voto en blanco para ${cargo}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#64748b',
      cancelButtonColor: '#cbd5e1',
      confirmButtonText: 'Sí, votar en blanco',
      cancelButtonText: 'Cerrar',
    }).then((result) => {
      if (result.isConfirmed) {
        this.registrarYProgresar(cargo, 'blanco');
      }
    });
  }

  private registrarYProgresar(cargo: string, candidatoId: string) {
    this.dbService.registrarVoto(cargo, candidatoId);

    if (this.etapaActual === 'personeria') {
      this.etapaActual = 'contraloria';
      Swal.fire({
        title: '¡Voto Recibido!',
        text: 'Ahora procede a votar por Contraloría.',
        icon: 'success',
        timer: 1500,
        showConfirmButton: false,
      });
    } else if (this.etapaActual === 'contraloria') {
      this.etapaActual = 'finalizado';
      Swal.fire({
        title: '¡Votación Finalizada!',
        text: 'Muchas gracias por participar en la jornada electoral.',
        icon: 'success',
        confirmButtonText: 'Finalizar',
        confirmButtonColor: '#1C618C',
      }).then(() => {
        this.reiniciarVotacion();
      });
    }
  }

  reiniciarVotacion() {
    this.etapaActual = 'personeria';
  }
}
