import { CurrencyPipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpErrorUi } from '../../../../core/models/http-error-ui.model';
import { AlertComponent } from '../../../../shared/components/alert/alert.component';
import { LoaderComponent } from '../../../../shared/components/loader/loader.component';
import { ProductoResponse } from '../../models/producto.model';
import { ProductosService } from '../../services/productos.service';

type SortDirection = 'asc' | 'desc';

@Component({
  selector: 'app-productos-list',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, FormsModule, LoaderComponent, AlertComponent],
  templateUrl: './productos-list.component.html',
  styleUrl: './productos-list.component.css'
})
export class ProductosListComponent implements OnInit {
  productos: ProductoResponse[] = [];
  page = 0;
  size = 5;
  totalPages = 0;
  totalElements = 0;
  nombre = '';
  sortField = 'nombre';
  sortDirection: SortDirection = 'asc';
  loading = false;
  errorMessage = '';
  successMessage = '';

  constructor(private readonly productosService: ProductosService) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading = true;
    this.errorMessage = '';
    this.productosService
      .listar({
        page: this.page,
        size: this.size,
        nombre: this.nombre.trim() || undefined,
        sort: `${this.sortField},${this.sortDirection}`
      })
      .subscribe({
        next: (response) => {
          this.productos = response.content;
          this.page = response.page;
          this.totalPages = response.totalPages;
          this.totalElements = response.totalElements;
          this.loading = false;
        },
        error: (error: unknown) => {
          this.errorMessage = this.toMessage(error);
          this.loading = false;
        }
      });
  }

  buscar(): void {
    this.page = 0;
    this.loadProducts();
  }

  limpiarBusqueda(): void {
    this.nombre = '';
    this.buscar();
  }

  previousPage(): void {
    if (this.page <= 0 || this.loading) {
      return;
    }
    this.page -= 1;
    this.loadProducts();
  }

  nextPage(): void {
    if (this.page + 1 >= this.totalPages || this.loading) {
      return;
    }
    this.page += 1;
    this.loadProducts();
  }

  toggleSort(field: string): void {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = 'asc';
    }

    this.buscar();
  }

  deleteProduct(producto: ProductoResponse): void {
    if (
      !confirm(
        `Confirma eliminar producto ${producto.nombre} (${producto.sku})?`
      )
    ) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.productosService.eliminar(producto.id).subscribe({
      next: () => {
        this.successMessage = 'Producto eliminado correctamente.';
        this.loadProducts();
      },
      error: (error: unknown) => {
        this.errorMessage = this.toMessage(error);
        this.loading = false;
      }
    });
  }

  private toMessage(error: unknown): string {
    if (this.isHttpErrorUi(error)) {
      return `${error.title}: ${error.message}`;
    }

    return 'No fue posible completar la operacion.';
  }

  private isHttpErrorUi(error: unknown): error is HttpErrorUi {
    return (
      typeof error === 'object' &&
      error !== null &&
      'title' in error &&
      'message' in error
    );
  }
}
