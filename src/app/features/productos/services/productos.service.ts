import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { PageResponse } from '../../../core/models/page-response.model';
import {
  ListarProductosParams,
  ProductoRequest,
  ProductoResponse,
  SpringPageRaw,
  normalizePageResponse
} from '../models/producto.model';

@Injectable({
  providedIn: 'root'
})
export class ProductosService {
  private readonly endpoint = `${environment.baseUrl}/api/v1/productos`;

  constructor(private readonly http: HttpClient) {}

  listar(
    params: ListarProductosParams
  ): Observable<PageResponse<ProductoResponse>> {
    let httpParams = new HttpParams()
      .set('page', String(params.page))
      .set('size', String(params.size));

    if (params.nombre) {
      httpParams = httpParams.set('nombre', params.nombre);
    }

    if (params.sort) {
      httpParams = httpParams.set('sort', params.sort);
    }

    return this.http
      .get<SpringPageRaw<ProductoResponse>>(this.endpoint, {
        params: httpParams
      })
      .pipe(map((response) => normalizePageResponse(response)));
  }

  obtenerPorId(id: number): Observable<ProductoResponse> {
    return this.http.get<ProductoResponse>(`${this.endpoint}/${id}`);
  }

  crear(payload: ProductoRequest): Observable<ProductoResponse> {
    return this.http.post<ProductoResponse>(this.endpoint, payload);
  }

  actualizar(id: number, payload: ProductoRequest): Observable<ProductoResponse> {
    return this.http.put<ProductoResponse>(`${this.endpoint}/${id}`, payload);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.endpoint}/${id}`);
  }
}
