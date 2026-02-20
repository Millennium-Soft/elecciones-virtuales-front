import { Component, OnInit } from '@angular/core';
import { LocalDbService, Candidato } from '../../services/local-db.service';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-candidate-dashboard',
  templateUrl: './candidate-dashboard.component.html',
  styleUrls: ['./candidate-dashboard.component.css'],
})
export class CandidateDashboardComponent implements OnInit {
  candidatos: Candidato[] = [];
  anioActual = new Date().getFullYear();

  // Configuración del sistema
  config = {
    fechaCierre: '',
    censoElectoral: 0,
  };

  // Modelo del formulario
  formCandidato = {
    nombreCompleto: '',
    cargo: '',
    numeroLista: null as number | null,
    foto: '',
    logo: '',
  };

  imagePreview: string | null = null;
  logoPreview: string | null = null;

  // Estado de edición
  modoEdicion = false;
  candidatoEditandoId: number | null = null;

  constructor(
    private dbService: LocalDbService,
    private authService: AuthService,
    private router: Router,
  ) {}

  logout() {
    this.authService.logout();
    this.router.navigate(['/tarjeton']);
  }

  resetVotos() {
    Swal.fire({
      title: '¿Restablecer Votos?',
      text: 'Se eliminarán todos los votos registrados hasta el momento. Esta acción no se puede deshacer.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#D91E1E',
      confirmButtonText: 'Sí, borrar votos',
      cancelButtonText: 'Cancelar',
    }).then((result) => {
      if (result.isConfirmed) {
        this.dbService.limpiarVotos();
        Swal.fire('¡Listo!', 'Los votos han sido eliminados.', 'success');
      }
    });
  }

  resetTodo() {
    Swal.fire({
      title: '¿BORRAR TODO?',
      text: 'Se eliminarán CANDIDATOS y VOTOS. El sistema quedará en blanco.',
      icon: 'error',
      showCancelButton: true,
      confirmButtonColor: '#D91E1E',
      confirmButtonText: 'Sí, borrar todo',
      cancelButtonText: 'Cancelar',
    }).then((result) => {
      if (result.isConfirmed) {
        this.dbService.limpiarTodo();
        Swal.fire(
          'Reinicio Total',
          'El sistema ha sido restablecido.',
          'success',
        );
      }
    });
  }

  ngOnInit(): void {
    this.dbService.getCandidatos$().subscribe((data) => {
      this.candidatos = data;
    });

    this.dbService.getConfig$().subscribe((cfg) => {
      if (cfg) {
        this.config.fechaCierre = cfg.fechaCierre;
        this.config.censoElectoral = cfg.censoElectoral;
      }
    });
  }

  actualizarParametros() {
    this.dbService.actualizarConfig({
      fechaCierre: this.config.fechaCierre,
      censoElectoral: this.config.censoElectoral,
    });
    Swal.fire(
      '¡Actualizado!',
      'Los parámetros del sistema han sido guardados.',
      'success',
    );
  }

  toggleDarkMode() {
    document.documentElement.classList.toggle('dark');
  }

  onFileSelected(event: any, type: 'foto' | 'logo') {
    const file = event.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        Swal.fire('Error', 'La imagen es demasiado grande (Máx 2MB)', 'error');
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        if (type === 'foto') {
          this.imagePreview = reader.result as string;
          this.formCandidato.foto = reader.result as string;
        } else {
          this.logoPreview = reader.result as string;
          this.formCandidato.logo = reader.result as string;
        }
      };
      reader.readAsDataURL(file);
    }
  }

  registrarCandidato() {
    if (
      !this.formCandidato.nombreCompleto ||
      !this.formCandidato.cargo ||
      !this.formCandidato.numeroLista
    ) {
      Swal.fire(
        'Atención',
        'Por favor completa todos los campos requeridos',
        'warning',
      );
      return;
    }

    // Verificar si el número de lista ya existe en ese cargo (excluyendo al que estamos editando)
    const existe = this.candidatos.find(
      (c) =>
        c.cargo === this.formCandidato.cargo &&
        c.numeroLista === this.formCandidato.numeroLista &&
        c.$loki !== this.candidatoEditandoId,
    );
    if (existe) {
      Swal.fire(
        'Error',
        'El número de lista ya está asignado para este cargo',
        'error',
      );
      return;
    }

    if (this.modoEdicion && this.candidatoEditandoId) {
      this.dbService.actualizarCandidato({
        $loki: this.candidatoEditandoId,
        nombreCompleto: this.formCandidato.nombreCompleto,
        cargo: this.formCandidato.cargo,
        numeroLista: this.formCandidato.numeroLista as number,
        foto: this.formCandidato.foto,
        logo: this.formCandidato.logo,
        creadoEn: new Date().toISOString(), // O mantener la original si fuera necesario
      });
      Swal.fire('¡Éxito!', 'Candidato actualizado correctamente', 'success');
    } else {
      this.dbService.agregarCandidato({
        nombreCompleto: this.formCandidato.nombreCompleto,
        cargo: this.formCandidato.cargo,
        numeroLista: this.formCandidato.numeroLista as number,
        foto: this.formCandidato.foto,
        logo: this.formCandidato.logo,
      });
      Swal.fire('¡Éxito!', 'Candidato registrado correctamente', 'success');
    }

    this.resetForm();
  }

  prepararEdicion(candidato: Candidato) {
    this.modoEdicion = true;
    this.candidatoEditandoId = candidato.$loki || null;
    this.formCandidato = {
      nombreCompleto: candidato.nombreCompleto,
      cargo: candidato.cargo,
      numeroLista: candidato.numeroLista,
      foto: candidato.foto || '',
      logo: candidato.logo || '',
    };
    this.imagePreview = candidato.foto || null;
    this.logoPreview = candidato.logo || null;

    // Scroll al formulario (opcional)
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelarEdicion() {
    this.resetForm();
  }

  resetForm() {
    this.formCandidato = {
      nombreCompleto: '',
      cargo: '',
      numeroLista: null,
      foto: '',
      logo: '',
    };
    this.imagePreview = null;
    this.logoPreview = null;
    this.modoEdicion = false;
    this.candidatoEditandoId = null;
  }

  eliminarCandidato(candidato: Candidato) {
    Swal.fire({
      title: '¿Estás seguro?',
      text: `Vas a eliminar a ${candidato.nombreCompleto}`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#D91E1E',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    }).then((result) => {
      if (result.isConfirmed) {
        if (candidato.$loki) {
          this.dbService.eliminarCandidato(candidato.$loki);
          Swal.fire('Eliminado', 'El candidato ha sido removido.', 'success');
        }
      }
    });
  }
}
