import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { httpErrorInterceptor } from '../../../core/interceptors/http-error.interceptor';
import { HttpErrorUi } from '../../../core/models/http-error-ui.model';
import { ProductoRequest } from '../models/producto.model';
import { ProductosService } from './productos.service';

describe('ProductosService', () => {
  let service: ProductosService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ProductosService,
        provideHttpClient(withInterceptors([httpErrorInterceptor])),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(ProductosService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe listar con paginacion', () => {
    let actualPage = 0;
    service
      .listar({ page: 0, size: 5, nombre: 'lap', sort: 'nombre,asc' })
      .subscribe((response) => {
        actualPage = response.page;
        expect(response.content.length).toBe(1);
        expect(response.totalElements).toBe(1);
      });

    const req = httpMock.expectOne((request) => {
      return request.url.endsWith('/api/v1/productos');
    });

    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('page')).toBe('0');
    expect(req.request.params.get('size')).toBe('5');
    expect(req.request.params.get('nombre')).toBe('lap');
    expect(req.request.params.get('sort')).toBe('nombre,asc');

    req.flush({
      content: [
        {
          id: 1,
          sku: 'SKU-01',
          nombre: 'Laptop',
          categoria: 'Computo',
          precio: 1000,
          stock: 4,
          activo: true
        }
      ],
      number: 0,
      size: 5,
      totalElements: 1,
      totalPages: 1
    });

    expect(actualPage).toBe(0);
  });

  it('debe crear producto', () => {
    const payload: ProductoRequest = {
      sku: 'SKU-02',
      nombre: 'Mouse',
      categoria: 'Periferico',
      precio: 20,
      stock: 100,
      activo: true
    };

    service.crear(payload).subscribe((response) => {
      expect(response.id).toBe(2);
      expect(response.nombre).toBe('Mouse');
    });

    const req = httpMock.expectOne((request) => {
      return request.url.endsWith('/api/v1/productos');
    });
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);

    req.flush({
      id: 2,
      ...payload
    });
  });

  it('debe mapear error 404 desde interceptor', () => {
    let actualError: HttpErrorUi | null = null;

    service.obtenerPorId(999).subscribe({
      next: () => fail('Se esperaba error'),
      error: (error: HttpErrorUi) => {
        actualError = error;
      }
    });

    const req = httpMock.expectOne((request) =>
      request.url.endsWith('/api/v1/productos/999')
    );
    req.flush({}, { status: 404, statusText: 'Not Found' });

    expect(actualError?.status).toBe(404);
    expect(actualError?.title).toContain('no encontrado');
  });

  it('debe mapear error 409 desde interceptor', () => {
    const payload: ProductoRequest = {
      sku: 'SKU-EXISTE',
      nombre: 'Duplicado',
      categoria: 'Test',
      precio: 1,
      stock: 1,
      activo: true
    };

    let actualError: HttpErrorUi | null = null;

    service.crear(payload).subscribe({
      next: () => fail('Se esperaba error'),
      error: (error: HttpErrorUi) => {
        actualError = error;
      }
    });

    const req = httpMock.expectOne((request) =>
      request.url.endsWith('/api/v1/productos')
    );
    req.flush({}, { status: 409, statusText: 'Conflict' });

    expect(actualError?.status).toBe(409);
    expect(actualError?.title).toContain('Conflicto');
  });
});
