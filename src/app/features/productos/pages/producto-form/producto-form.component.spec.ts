import { convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductoFormComponent } from './producto-form.component';
import { ProductosService } from '../../services/productos.service';

describe('ProductoFormComponent', () => {
  let fixture: ComponentFixture<ProductoFormComponent>;
  let component: ProductoFormComponent;
  let productosServiceSpy: jasmine.SpyObj<ProductosService>;
  let routerSpy: jasmine.SpyObj<Router>;
  let activatedRouteStub: { snapshot: { paramMap: ReturnType<typeof convertToParamMap> } };

  beforeEach(async () => {
    productosServiceSpy = jasmine.createSpyObj<ProductosService>('ProductosService', [
      'crear',
      'actualizar',
      'obtenerPorId'
    ]);
    routerSpy = jasmine.createSpyObj<Router>('Router', ['navigate']);
    activatedRouteStub = {
      snapshot: {
        paramMap: convertToParamMap({})
      }
    };

    productosServiceSpy.crear.and.returnValue(
      of({
        id: 1,
        sku: 'SKU-1',
        nombre: 'Nuevo',
        categoria: 'Cat',
        precio: 12,
        stock: 2,
        activo: true
      })
    );
    productosServiceSpy.actualizar.and.returnValue(
      of({
        id: 10,
        sku: 'SKU-10',
        nombre: 'Editado',
        categoria: 'Cat',
        precio: 20,
        stock: 10,
        activo: true
      })
    );
    productosServiceSpy.obtenerPorId.and.returnValue(
      of({
        id: 10,
        sku: 'SKU-10',
        nombre: 'Base',
        categoria: 'Cat',
        precio: 10,
        stock: 1,
        activo: true
      })
    );

    await TestBed.configureTestingModule({
      imports: [ProductoFormComponent],
      providers: [
        { provide: ProductosService, useValue: productosServiceSpy },
        { provide: Router, useValue: routerSpy },
        { provide: ActivatedRoute, useValue: activatedRouteStub }
      ]
    }).compileComponents();
  });

  function crearComponente(): void {
    fixture = TestBed.createComponent(ProductoFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('debe validar formulario obligatorio', () => {
    crearComponente();

    component.form.patchValue({
      sku: '',
      nombre: '',
      categoria: '',
      precio: 0,
      stock: -1
    });

    component.save();

    expect(component.form.invalid).toBeTrue();
    expect(productosServiceSpy.crear).not.toHaveBeenCalled();
  });

  it('debe llamar crear cuando esta en modo nuevo', () => {
    crearComponente();

    component.form.patchValue({
      sku: 'SKU-99',
      nombre: 'Producto nuevo',
      categoria: 'General',
      precio: 15,
      stock: 7,
      activo: true
    });

    component.save();

    expect(productosServiceSpy.crear).toHaveBeenCalled();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/productos']);
  });

  it('debe llamar actualizar cuando esta en modo editar', () => {
    activatedRouteStub.snapshot.paramMap = convertToParamMap({ id: '10' });
    crearComponente();

    component.form.patchValue({
      sku: 'SKU-10',
      nombre: 'Producto editado',
      categoria: 'General',
      precio: 25,
      stock: 11,
      activo: true
    });

    component.save();

    expect(productosServiceSpy.obtenerPorId).toHaveBeenCalledWith(10);
    expect(productosServiceSpy.actualizar).toHaveBeenCalled();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/productos']);
  });
});
