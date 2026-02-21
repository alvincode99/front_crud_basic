import { CurrencyPipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HttpErrorUi } from '../../../../core/models/http-error-ui.model';
import { AlertComponent } from '../../../../shared/components/alert/alert.component';
import { LoaderComponent } from '../../../../shared/components/loader/loader.component';
import { ProductoResponse } from '../../models/producto.model';
import { ProductosService } from '../../services/productos.service';

@Component({
  selector: 'app-producto-detail',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, LoaderComponent, AlertComponent],
  templateUrl: './producto-detail.component.html',
  styleUrl: './producto-detail.component.css'
})
export class ProductoDetailComponent implements OnInit {
  producto: ProductoResponse | null = null;
  loading = false;
  errorMessage = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly productosService: ProductosService
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      this.errorMessage = 'Id de producto no valido.';
      return;
    }

    this.loading = true;
    this.productosService.obtenerPorId(Number(idParam)).subscribe({
      next: (response) => {
        this.producto = response;
        this.loading = false;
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

    return 'No fue posible cargar el producto.';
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
