import { Routes } from '@angular/router';

export const appRoutes: Routes = [
  {
    path: '',
    redirectTo: 'productos',
    pathMatch: 'full'
  },
  {
    path: 'productos',
    loadChildren: () =>
      import('./features/productos/productos.routes').then(
        (m) => m.PRODUCTOS_ROUTES
      )
  },
  {
    path: '**',
    redirectTo: 'productos'
  }
];
