import {
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpStatusCode
} from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { HttpErrorUi } from '../models/http-error-ui.model';

function mapHttpError(error: HttpErrorResponse): HttpErrorUi {
  if (error.status === 0) {
    return {
      status: 0,
      title: 'Sin conexion',
      message:
        'No se pudo conectar con el backend. Verifica que este corriendo en http://localhost:8080.'
    };
  }

  if (error.status === HttpStatusCode.NotFound) {
    return {
      status: error.status,
      title: 'Recurso no encontrado',
      message: 'El recurso solicitado no existe.'
    };
  }

  if (error.status === HttpStatusCode.Conflict) {
    return {
      status: error.status,
      title: 'Conflicto de datos',
      message: 'Ya existe un registro con datos duplicados.'
    };
  }

  return {
    status: error.status,
    title: 'Error de servidor',
    message: 'Ocurrio un error inesperado. Intenta nuevamente mas tarde.'
  };
}

export const httpErrorInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        return throwError(() => mapHttpError(error));
      }

      return throwError(() => ({
        status: -1,
        title: 'Error no controlado',
        message: 'Se produjo un error no esperado.'
      }));
    })
  );
