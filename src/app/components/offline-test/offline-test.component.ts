import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { LocalDbService, RegistroLocal } from '../../services/local-db.service';

@Component({
  selector: 'app-offline-test',
  templateUrl: './offline-test.component.html',
  styleUrls: ['./offline-test.component.css'],
})
export class OfflineTestComponent implements OnInit, OnDestroy {
  form: FormGroup;
  registros: RegistroLocal[] = [];
  dbPath: string = '';
  guardando = false;
  mensajeExito = '';

  private sub: Subscription = new Subscription();

  constructor(
    private fb: FormBuilder,
    private localDb: LocalDbService,
  ) {
    this.form = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      fecha: [new Date().toISOString().split('T')[0], Validators.required],
    });
  }

  ngOnInit(): void {
    this.dbPath = this.localDb.getDbPath();

    this.sub = this.localDb.getRegistros$().subscribe((registros) => {
      this.registros = registros;
    });
  }

  guardar(): void {
    if (this.form.invalid) return;

    this.guardando = true;
    const { nombre, fecha } = this.form.value;

    this.localDb.agregarRegistro(nombre, fecha);

    this.mensajeExito = `✅ "${nombre}" guardado en disco local.`;
    this.form.reset({ fecha: new Date().toISOString().split('T')[0] });
    this.guardando = false;

    setTimeout(() => (this.mensajeExito = ''), 3000);
  }

  eliminar(lokiId: number | undefined): void {
    if (lokiId !== undefined) {
      this.localDb.eliminarRegistro(lokiId);
    }
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }
}
