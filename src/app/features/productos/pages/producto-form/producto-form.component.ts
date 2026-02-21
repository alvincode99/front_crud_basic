import { Component, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorUi } from '../../../../core/models/http-error-ui.model';
import { AlertComponent } from '../../../../shared/components/alert/alert.component';
import { LoaderComponent } from '../../../../shared/components/loader/loader.component';
import { ProductoRequest } from '../../models/producto.model';
import { ProductosService } from '../../services/productos.service';

@Component({
  selector: 'app-producto-form',
  standalone: true,
  imports: [ReactiveFormsModule, LoaderComponent, AlertComponent],
  templateUrl: './producto-form.component.html',
  styleUrl: './producto-form.component.css'
})
export class ProductoFormComponent implements OnInit {
  readonly form = this.fb.nonNullable.group({
    sku: ['', [Validators.required]],
    nombre: ['', [Validators.required]],
    categoria: ['', [Validators.required]],
    precio: [0, [Validators.required, Validators.min(0.01)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    activo: [true]
  });

  productoId: number | null = null;
  loading = false;
  submitting = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private readonly fb: FormBuilder,
    private readonly productosService: ProductosService,
    private readonly route: ActivatedRoute,
    private readonly router: Router
  ) {}

  get isEditMode(): boolean {
    return this.productoId !== null;
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      return;
    }

    this.productoId = Number(idParam);
    this.loadProduct(this.productoId);
  }

  save(): void {
    this.form.markAllAsTouched();
    this.errorMessage = '';
    this.successMessage = '';

    if (this.form.invalid) {
      return;
    }

    this.submitting = true;
    const payload: ProductoRequest = this.form.getRawValue();

    if (this.isEditMode && this.productoId !== null) {
      this.productosService.actualizar(this.productoId, payload).subscribe({
        next: () => {
          this.successMessage = 'Producto actualizado correctamente.';
          this.submitting = false;
          this.router.navigate(['/productos']);
        },
        error: (error: unknown) => {
          this.errorMessage = this.toMessage(error);
          this.submitting = false;
        }
      });
      return;
    }

    this.productosService.crear(payload).subscribe({
      next: () => {
        this.successMessage = 'Producto creado correctamente.';
        this.submitting = false;
        this.router.navigate(['/productos']);
      },
      error: (error: unknown) => {
        this.errorMessage = this.toMessage(error);
        this.submitting = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/productos']);
  }

  fieldError(field: 'sku' | 'nombre' | 'categoria' | 'precio' | 'stock'): string {
    const control = this.form.controls[field];
    if (!control.touched || !control.errors) {
      return '';
    }

    if (control.errors['required']) {
      return 'Campo obligatorio.';
    }

    if (control.errors['min']) {
      if (field === 'precio') {
        return 'Precio debe ser mayor a 0.';
      }

      return 'Stock no puede ser negativo.';
    }

    return 'Valor invalido.';
  }

  private loadProduct(id: number): void {
    this.loading = true;
    this.productosService.obtenerPorId(id).subscribe({
      next: (producto) => {
        this.form.patchValue({
          sku: producto.sku,
          nombre: producto.nombre,
          categoria: producto.categoria,
          precio: producto.precio,
          stock: producto.stock,
          activo: producto.activo
        });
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
