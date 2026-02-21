import { Routes } from '@angular/router';
import { ProductoDetailComponent } from './pages/producto-detail/producto-detail.component';
import { ProductoFormComponent } from './pages/producto-form/producto-form.component';
import { ProductosListComponent } from './pages/productos-list/productos-list.component';

export const PRODUCTOS_ROUTES: Routes = [
  {
    path: '',
    component: ProductosListComponent
  },
  {
    path: 'nuevo',
    component: ProductoFormComponent
  },
  {
    path: ':id/editar',
    component: ProductoFormComponent
  },
  {
    path: ':id',
    component: ProductoDetailComponent
  }
];
