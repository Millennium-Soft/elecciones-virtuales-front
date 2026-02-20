import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

// Declaramos los tipos de Loki para TypeScript
declare const require: any;

export interface Candidato {
  $loki?: number;
  id?: string;
  nombreCompleto: string;
  cargo: string;
  numeroLista: number;
  foto?: string; // Base64 o ruta local
  logo?: string; // Base64 o ruta del logo de campaña
  creadoEn: string;
}

export interface Voto {
  $loki?: number;
  id?: string;
  candidatoId: string; // ID del candidato o 'blanco'
  cargo: string;
  fecha: string;
}

export interface Config {
  $loki?: number;
  id: string; // 'global_config'
  fechaCierre: string; // ISO string o formato fecha
  censoElectoral: number;
}

@Injectable({
  providedIn: 'root',
})
export class LocalDbService {
  private db: any;
  private candidatosColeccion: any;
  private votosColeccion: any;
  private configColeccion: any;

  private candidatos$ = new BehaviorSubject<Candidato[]>([]);
  private votos$ = new BehaviorSubject<Voto[]>([]);
  private config$ = new BehaviorSubject<Config | null>(null);

  /** Ruta del archivo de base de datos en el sistema de archivos */
  private dbPath: string;

  constructor() {
    this.dbPath = this.resolveDbPath();
    this.initDb();
  }

  /**
   * Resuelve la ruta del archivo de BD.
   * En Electron usa app.getPath('userData'); en el navegador usa un path temporal.
   */
  private resolveDbPath(): string {
    try {
      // Verificar si estamos en Electron
      const electron = (window as any).require('electron');
      const { remote, app } = electron;
      const electronApp = app || (remote && remote.app);

      if (electronApp) {
        const path = (window as any).require('path');
        const userDataPath = electronApp.getPath('userData');
        return path.join(userDataPath, 'elecciones-db.json');
      }
    } catch (e) {
      console.warn(
        'LocalDbService: No se detectó Electron, usando fallback de navegador.',
        e,
      );
    }
    return 'elecciones-db.json';
  }

  /** Inicializa LokiJS con persistencia en disco */
  private initDb(): void {
    try {
      const Loki = (window as any).require('lokijs');

      this.db = new Loki(this.dbPath, {
        autoload: true,
        autoloadCallback: () => this.onDbLoaded(),
        autosave: true,
        autosaveInterval: 5000,
      });
    } catch (e) {
      console.error('Error inicializando LokiJS:', e);
    }
  }

  /** Callback cuando la BD se carga desde disco */
  private onDbLoaded(): void {
    // Colección de Candidatos
    this.candidatosColeccion = this.db.getCollection('candidatos');
    if (!this.candidatosColeccion) {
      this.candidatosColeccion = this.db.addCollection('candidatos', {
        indices: ['id', 'numeroLista'],
      });
    }

    // Colección de Votos
    this.votosColeccion = this.db.getCollection('votos');
    if (!this.votosColeccion) {
      this.votosColeccion = this.db.addCollection('votos', {
        indices: ['candidatoId', 'cargo'],
      });
    }

    // Colección de Configuración
    this.configColeccion = this.db.getCollection('config');
    if (!this.configColeccion) {
      this.configColeccion = this.db.addCollection('config', {
        indices: ['id'],
      });
      // Insertar config por defecto si no existe
      this.configColeccion.insert({
        id: 'global_config',
        fechaCierre: '2026-03-12',
        censoElectoral: 1200,
      });
    }

    this.emitirCandidatos();
    this.emitirVotos();
    this.emitirConfig();
  }

  /** Emite el estado actual de los candidatos */
  private emitirCandidatos(): void {
    if (this.candidatosColeccion) {
      const todos = this.candidatosColeccion.find() as Candidato[];
      this.candidatos$.next([...todos]);
    }
  }

  /** Emite el estado actual de los votos */
  private emitirVotos(): void {
    if (this.votosColeccion) {
      const todos = this.votosColeccion.find() as Voto[];
      this.votos$.next([...todos]);
    }
  }

  /** Emite el estado actual de la configuración */
  private emitirConfig(): void {
    if (this.configColeccion) {
      const config = this.configColeccion.findOne({ id: 'global_config' });
      this.config$.next(config ? { ...config } : null);
    }
  }

  /**
   * Observable reactivo con todos los candidatos.
   */
  getCandidatos$(): Observable<Candidato[]> {
    return this.candidatos$.asObservable();
  }

  /**
   * Observable reactivo con todos los votos.
   */
  getVotos$(): Observable<Voto[]> {
    return this.votos$.asObservable();
  }

  /**
   * Observable reactivo con la configuración.
   */
  getConfig$(): Observable<Config | null> {
    return this.config$.asObservable();
  }

  /**
   * Agrega un nuevo candidato.
   */
  agregarCandidato(candidato: Omit<Candidato, 'id' | 'creadoEn'>): void {
    if (!this.candidatosColeccion) {
      console.error('LocalDbService: La colección no está lista.');
      return;
    }

    const nuevo: Candidato = {
      ...candidato,
      id: this.generarId(),
      creadoEn: new Date().toISOString(),
    };

    this.candidatosColeccion.insert(nuevo);
    this.db.saveDatabase();
    this.emitirCandidatos();
  }

  /**
   * Registra un voto.
   */
  registrarVoto(cargo: string, candidatoId: string): void {
    if (!this.votosColeccion) return;

    const nuevoVoto: Voto = {
      id: this.generarId(),
      candidatoId,
      cargo,
      fecha: new Date().toISOString(),
    };

    this.votosColeccion.insert(nuevoVoto);
    this.db.saveDatabase();
    this.emitirVotos();
  }

  /**
   * Actualiza la configuración global.
   */
  actualizarConfig(data: Partial<Omit<Config, 'id' | '$loki'>>): void {
    if (!this.configColeccion) return;

    const config = this.configColeccion.findOne({ id: 'global_config' });
    if (config) {
      Object.assign(config, data);
      this.configColeccion.update(config);
      this.db.saveDatabase();
      this.emitirConfig();
    }
  }

  /**
   * Elimina un candidato.
   */
  eliminarCandidato(lokiId: number): void {
    if (!this.candidatosColeccion) return;

    const registro = this.candidatosColeccion.get(lokiId);
    if (registro) {
      this.candidatosColeccion.remove(registro);
      this.db.saveDatabase();
      this.emitirCandidatos();
    }
  }

  /**
   * Actualiza la información de un candidato.
   */
  actualizarCandidato(candidato: Candidato): void {
    if (!this.candidatosColeccion || !candidato.$loki) return;

    const registro = this.candidatosColeccion.get(candidato.$loki);
    if (registro) {
      Object.assign(registro, candidato);
      this.candidatosColeccion.update(registro);
      this.db.saveDatabase();
      this.emitirCandidatos();
    }
  }

  /**
   * Elimina todos los votos registrados.
   */
  limpiarVotos(): void {
    if (!this.votosColeccion) return;
    this.votosColeccion.clear();
    this.db.saveDatabase();
    this.emitirVotos();
  }

  /**
   * Elimina todos los candidatos y sus votos.
   */
  limpiarTodo(): void {
    if (this.votosColeccion) this.votosColeccion.clear();
    if (this.candidatosColeccion) this.candidatosColeccion.clear();
    this.db.saveDatabase();
    this.emitirCandidatos();
    this.emitirVotos();
  }

  getDbPath(): string {
    return this.dbPath;
  }

  private generarId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}
