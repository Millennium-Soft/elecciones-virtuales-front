# 🗳️ Elecciones Virtuales - Desktop App

![Logo de la MSFOT](https://firebasestorage.googleapis.com/v0/b/doctoradocienciasdelasaludusco.appspot.com/o/CARNETIZACION%2Fmsoft-250.png?alt=media&token=c7841b57-f0f0-42ca-a079-d1926963a811)

[![Angular](https://img.shields.io/badge/Angular-15.2.0-DD0031?style=for-the-badge&logo=angular)](https://angular.io/)
[![Electron](https://img.shields.io/badge/Electron-28.3.3-47848F?style=for-the-badge&logo=electron)](https://www.electronjs.org/)
[![LokiJS](https://img.shields.io/badge/Database-LokiJS-orange?style=for-the-badge)](https://lokijs.org/)
[![Status](https://img.shields.io/badge/Status-Desarrollo-green?style=for-the-badge)]()

**Elecciones Virtuales** es una solución robusta y moderna diseñada para la gestión de procesos electorales en instituciones educativas. Transformada en una aplicación de escritorio nativa, garantiza un funcionamiento **100% offline**, eliminando la dependencia de servidores externos o conexión a internet durante la jornada de votación.

---

## 🚀 Características Principales

- **💻 Aplicación Nativa:** Empaquetada con Electron para ejecutarse directamente en sistemas Windows.
- **🔌 100% Offline:** Utiliza **LokiJS** como base de datos local persistente (JSON), permitiendo que toda la información se almacene localmente sin necesidad de internet.
- **🗳️ Gestión Electoral:** Soporta múltiples categorías de elección (Personería, Contraloría).
- **🔒 Módulo Administrativo:** Acceso protegido para la configuración de candidatos, reseteo de votos y auditoría.
- **📊 Reportes Detallados:** Generación de actas oficiales de resultados con gráficas en tiempo real, exportación a PDF, Excel e impresión directa.
- **🎨 Interfaz Premium:** Diseño limpio y responsivo utilizando Angular Material, Bootstrap y animaciones fluidas.

---

## 🛠️ Tecnologías Implementadas

### Core

- **Angular 15**: Framework principal para la lógica y SPA.
- **Electron**: Contenedor para la distribución como software de escritorio.
- **LokiJS**: Motor de base de datos embebido en memoria con persistencia de disco.

### UI / UX

- **Angular Material & Bootstrap 4.6**: Combinación para componentes de alta fidelidad y grids responsivos.
- **SweetAlert2**: Notificaciones interactivas y elegantes (Toasts).
- **Chart.js**: Visualización de datos y resultados electorales en tiempo real.
- **FontAwesome 6**: Set completo de iconos vectoriales.

### Utilidades

- **ExcelJS & File-Saver**: Generación y exportación de archivos Excel.
- **pdfmake**: Creación de documentos PDF dinámicos.
- **ngx-print**: Soporte nativo para impresión de actas desde el navegador/app.

---

## 🎨 Paleta de Colores

El sistema utiliza una identidad visual profesional basada en los siguientes tonos:

| Color      | Hexadecimal | Vista                                                     |
| ---------- | ----------- | --------------------------------------------------------- |
| Steel Gray | `#797F8C`   | ![#797F8C](https://placehold.co/100x20/797F8C/797F8C.png) |
| Deep Navy  | `#192A40`   | ![#192A40](https://placehold.co/100x20/192A40/192A40.png) |
| Dark Blue  | `#1B2E40`   | ![#1B2E40](https://placehold.co/100x20/1B2E40/1B2E40.png) |
| Ocean Blue | `#1C618C`   | ![#1C618C](https://placehold.co/100x20/1C618C/1C618C.png) |
| Soft Gray  | `#F2F2F2`   | ![#F2F2F2](https://placehold.co/100x20/F2F2F2/F2F2F2.png) |

---

## ⚙️ Instalación y Configuración

### Requisitos Previos

- [Node.js](https://nodejs.org/) (versión 16 o superior recomendada)
- [Angular CLI v15](https://angular.io/cli)

### Pasos

1. **Clonar el repositorio:**

   ```bash
   git clone https://github.com/Millennium-Soft/elecciones-virtuales-front.git
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```

---

## 🏃 Ejecución

### Modo Web (Desarrollo)

Para ejecutar la aplicación en el navegador tradicional:

```bash
npm run start
```

_Nota: Algunas funciones nativas de Electron podrían no estar disponibles en este modo._

### Modo Escritorio (Desarrollo)

Para lanzar la aplicación dentro del contenedor de Electron:

```bash
npm run electron:start
```

---

## 📦 Despliegue y Construcción (Build)

Para generar el instalador ejecutable (`.exe`) para Windows:

1. **Construir el paquete:**

   ```bash
   npm run electron:build
   ```

2. **Ubicación del instalador:**
   El ejecutable generado se encontrará en la carpeta:
   `dist-electron/Elecciones Virtuales Setup <version>.exe`

---

## 🛡️ Credenciales de Administración (Default)

- **Usuario:** `admon`
- **Contraseña:** `elecciones2026`

---

## 🤝 Contribuciones

Desarrollado por **Millennium Soft**. Para soporte o contribuciones, por favor contacte con el equipo de desarrollo.

---

© 2026 Millennium Soft - Todos los derechos reservados.
