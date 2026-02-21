import { of } from 'rxjs';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ProductosListComponent } from './productos-list.component';
import { ProductosService } from '../../services/productos.service';

describe('ProductosListComponent', () => {
  let fixture: ComponentFixture<ProductosListComponent>;
  let component: ProductosListComponent;
  let productosServiceSpy: jasmine.SpyObj<ProductosService>;

  beforeEach(async () => {
    productosServiceSpy = jasmine.createSpyObj<ProductosService>('ProductosService', [
      'listar',
      'eliminar'
    ]);

    productosServiceSpy.listar.and.returnValue(
      of({
        content: [
          {
            id: 1,
            sku: 'SKU-01',
            nombre: 'Teclado',
            categoria: 'Periferico',
            precio: 30,
            stock: 20,
            activo: true
          }
        ],
        page: 0,
        size: 5,
        totalElements: 1,
        totalPages: 1
      })
    );

    await TestBed.configureTestingModule({
      imports: [ProductosListComponent],
      providers: [
        provideRouter([]),
        { provide: ProductosService, useValue: productosServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductosListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('debe llamar al service al iniciar', () => {
    expect(productosServiceSpy.listar).toHaveBeenCalled();
    expect(component.productos.length).toBe(1);
  });

  it('debe renderizar la tabla con productos', () => {
    const element: HTMLElement = fixture.nativeElement;
    const bodyText = element.textContent ?? '';

    expect(bodyText).toContain('Teclado');
    expect(bodyText).toContain('SKU-01');
  });
});
