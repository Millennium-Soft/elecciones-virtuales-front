import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { OfflineTestComponent } from './components/offline-test/offline-test.component';

const routes: Routes = [
  //COMPONENTES DEL SISTEMA

  // Prueba de persistencia offline
  { path: 'offline-test', component: OfflineTestComponent },

  //REDIRECCIONAMIENTO COMOPONENTE POR DEFECTO PARA RUTAS INEXISTENTES EN EL NAVEGADOR
  { path: '', pathMatch: 'full', redirectTo: '/offline-test' },
  { path: '**', pathMatch: 'full', redirectTo: '/offline-test' },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      useHash: true,
      onSameUrlNavigation: 'reload',
    }),
  ],
  exports: [RouterModule],
})
export class AppRoutingModule {}
