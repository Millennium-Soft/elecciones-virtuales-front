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
  candidatosConsejo: Candidato[] = [];

  constructor(private dbService: LocalDbService) {}

  ngOnInit(): void {
    this.dbService.getCandidatos$().subscribe((data) => {
      this.candidatosPersoneria = data.filter((c) => c.cargo === 'Personería');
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
        this.dbService.registrarVoto(candidato.cargo, candidato.id!);
        Swal.fire({
          title: '¡Voto Registrado!',
          text: 'Tu voto ha sido procesado correctamente.',
          icon: 'success',
          timer: 2000,
          showConfirmButton: false,
        });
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
        this.dbService.registrarVoto(cargo, 'blanco');
        Swal.fire({
          title: '¡Voto Registrado!',
          text: 'Has votado en blanco.',
          icon: 'success',
          timer: 2000,
          showConfirmButton: false,
        });
      }
    });
  }
}
