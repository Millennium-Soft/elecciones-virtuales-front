import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

// Declaramos los tipos de Loki para TypeScript
declare const require: any;

export interface RegistroLocal {
  $loki?: number;
  id?: string;
  nombre: string;
  fecha: string;
  creadoEn: string;
}

@Injectable({
  providedIn: 'root',
})
export class LocalDbService {
  private db: any;
  private coleccion: any;
  private registros$ = new BehaviorSubject<RegistroLocal[]>([]);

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
      // Usamos (window as any).require para que Webpack no intente buildear estos módulos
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
        autosaveInterval: 2000, // Guardar cada 2 segundos
      });
    } catch (e) {
      console.error('Error inicializando LokiJS:', e);
      // Fallback simple si falla (por si acaso)
      const Loki = (window as any).require('lokijs');
      this.db = new Loki(this.dbPath);
      this.onDbLoaded();
    }
  }

  /** Callback cuando la BD se carga desde disco */
  private onDbLoaded(): void {
    // Obtener o crear la colección
    this.coleccion = this.db.getCollection('registros');
    if (!this.coleccion) {
      this.coleccion = this.db.addCollection('registros', {
        indices: ['id'],
      });
    }
    // Emitir los registros actuales
    this.emitirRegistros();
  }

  /** Emite el estado actual de los registros */
  private emitirRegistros(): void {
    if (this.coleccion) {
      const todos = this.coleccion.find() as RegistroLocal[];
      this.registros$.next([...todos]);
    }
  }

  /**
   * Observable reactivo con todos los registros.
   * Se actualiza automáticamente al agregar o eliminar.
   */
  getRegistros$(): Observable<RegistroLocal[]> {
    return this.registros$.asObservable();
  }

  /**
   * Agrega un nuevo registro a la base de datos local.
   */
  agregarRegistro(nombre: string, fecha: string): void {
    if (!this.coleccion) {
      console.error('LocalDbService: La colección aún no está lista.');
      return;
    }

    const nuevo: RegistroLocal = {
      id: this.generarId(),
      nombre: nombre.trim(),
      fecha,
      creadoEn: new Date().toISOString(),
    };

    this.coleccion.insert(nuevo);
    this.db.saveDatabase(); // Forzar guardado inmediato
    this.emitirRegistros();
  }

  /**
   * Elimina un registro por su $loki (id interno de LokiJS).
   */
  eliminarRegistro(lokiId: number): void {
    if (!this.coleccion) return;

    const registro = this.coleccion.get(lokiId);
    if (registro) {
      this.coleccion.remove(registro);
      this.db.saveDatabase();
      this.emitirRegistros();
    }
  }

  /** Retorna la ruta del archivo de base de datos (para mostrar en UI) */
  getDbPath(): string {
    return this.dbPath;
  }

  private generarId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}
