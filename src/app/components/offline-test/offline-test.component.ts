import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { LocalDbService, Candidato } from '../../services/local-db.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-offline-test',
  templateUrl: './offline-test.component.html',
  styleUrls: ['./offline-test.component.css'],
})
export class OfflineTestComponent implements OnInit, OnDestroy {
  candidatos: Candidato[] = [];
  private sub: Subscription | null = null;
  dbPath: string = '';

  constructor(private localDb: LocalDbService) {}

  ngOnInit(): void {
    this.dbPath = this.localDb.getDbPath();
    this.sub = this.localDb.getCandidatos$().subscribe((data) => {
      this.candidatos = data;
    });
  }

  ngOnDestroy(): void {
    if (this.sub) {
      this.sub.unsubscribe();
    }
  }

  testAdd() {
    this.localDb.agregarCandidato({
      nombreCompleto: 'Test ' + new Date().getTime(),
      cargo: 'Personería',
      numeroLista: Math.floor(Math.random() * 90) + 1,
      foto: '',
    });
  }

  testDelete(c: Candidato) {
    if (c.$loki) {
      this.localDb.eliminarCandidato(c.$loki);
    }
  }
}
