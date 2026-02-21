# Portal CRUD de Productos (Angular + Spring Boot)

Este proyecto implementa un portal Angular para administrar productos de tienda, consumiendo un backend Java Spring Boot ya existente.

## Vista del frontend
Imagen de referencia del portal en ejecucion:

![Vista del frontend CRUD Angular](docs/images/crud-angular.png)

## A) Que aprenderas
- Como estructurar un frontend Angular por capas (`core`, `features`, `shared`).
- Como consumir una API REST CRUD con `HttpClient`.
- Como usar formularios reactivos con validaciones.
- Como manejar errores HTTP con interceptor.
- Como crear pruebas unitarias para servicios y componentes.

## B) Requisitos previos
- Node.js LTS (recomendado 20.x)
- Angular CLI (`npm install -g @angular/cli`)
- Backend corriendo en `http://localhost:8080`

## C) Como correr en local
```bash
npm install
ng serve
```

Frontend disponible en:
- `http://localhost:4200`

Nota:
- El backend debe estar activo en `http://localhost:8080`

## D) Variables de entorno (environment)
Archivo local:
- `src/environments/environment.ts`

Archivo prod:
- `src/environments/environment.prod.ts`

Variable usada:
- `baseUrl`

Ejemplo:
```ts
export const environment = {
  production: false,
  baseUrl: 'http://localhost:8080'
};
```

## E) Arquitectura del proyecto
```text
src/
  app/
    core/
      interceptors/
      models/
    features/
      productos/
        models/
        pages/
          producto-detail/
          producto-form/
          productos-list/
        services/
    shared/
      components/
        alert/
        loader/
```

## F) Flujo CRUD
- Lista: consulta `GET /api/v1/productos` con `page`, `size`, `nombre`, `sort`
- Crear: envia `POST /api/v1/productos`
- Editar: carga `GET /api/v1/productos/{id}` y envia `PUT /api/v1/productos/{id}`
- Eliminar: confirma en UI y llama `DELETE /api/v1/productos/{id}`

## G) Manejo de errores (interceptor)
Se usa `httpErrorInterceptor` para transformar errores HTTP en mensajes de UI consistentes:
- Sin conexion (`status = 0`)
- Recurso no encontrado (`404`)
- Conflicto de datos (`409`)
- Error generico de servidor

## H) Pruebas unitarias
Para correr pruebas:
```bash
npm test
```

Cobertura incluida:
- `ProductosService`
  - listar con paginacion
  - crear producto
  - manejo de error 404 y 409
- `ProductosListComponent`
  - render de tabla
  - llamada a servicio en init
- `ProductoFormComponent`
  - validacion de formulario
  - llamada create/update segun modo

## I) Troubleshooting
1. Error CORS:
   - Verifica que backend permita origen `http://localhost:4200`
2. Backend apagado:
   - Revisa que Spring Boot este activo en puerto `8080`
3. Puerto ocupado:
   - Cambia puerto frontend: `ng serve --port 4300`
4. API no responde:
   - Valida `baseUrl` en `environment.ts`

## J) Diagramas Mermaid

### 1) Arquitectura general
```mermaid
flowchart LR
  UI[Angular UI] --> SVC[ProductosService]
  SVC --> API[Spring Boot API]
  API --> DB[(Base de datos)]
```

### 2) Secuencia crear producto
```mermaid
sequenceDiagram
  participant U as Usuario
  participant F as ProductoFormComponent
  participant S as ProductosService
  participant A as API Spring Boot

  U->>F: Completa formulario y pulsa Guardar
  F->>F: Valida campos
  F->>S: crear(payload)
  S->>A: POST /api/v1/productos
  A-->>S: 201 Created + producto
  S-->>F: respuesta producto
  F-->>U: Mensaje de exito y redireccion
```

### 3) Componentes del modulo productos
```mermaid
flowchart TD
  R[productos.routes] --> L[ProductosListComponent]
  R --> F[ProductoFormComponent]
  R --> D[ProductoDetailComponent]
  L --> S[ProductosService]
  F --> S
  D --> S
  L --> SH1[LoaderComponent]
  L --> SH2[AlertComponent]
  F --> SH1
  F --> SH2
  D --> SH1
  D --> SH2
```

### 4) Flujo de error con interceptor
```mermaid
flowchart TD
  C[Componente] --> H[HttpClient request]
  H --> X{Error HTTP?}
  X -- No --> OK[Respuesta normal]
  X -- Si --> I[httpErrorInterceptor]
  I --> M[Mapea status a modelo UI]
  M --> C
  C --> U[Mostrar alerta amigable]
```

## API consumida
- `POST /api/v1/productos`
- `GET /api/v1/productos`
- `GET /api/v1/productos/{id}`
- `PUT /api/v1/productos/{id}`
- `DELETE /api/v1/productos/{id}`

## Git y ramas (obligatorio)
Comandos base:
```bash
git init
git add .
git commit -m "feat: inicializa portal angular productos"
git branch -M main
git checkout -b develop
```

Flujo recomendado:
1. Crear rama feature desde `develop`
2. Hacer commits pequenos y claros
3. Abrir PR hacia `develop`
4. Integrar release desde `develop` hacia `main`

Ejemplo feature branch:
```bash
git checkout develop
git checkout -b feature/productos-lista
```

Convencion de commits:
- `feat: agrega pantalla de lista de productos`
- `fix: corrige validacion de precio en formulario`
- `docs: agrega diagrama de arquitectura en readme`

## CORS para Spring Boot
El backend debe permitir llamadas desde `http://localhost:4200`.

Snippet sugerido (referencia):
```java
@Configuration
public class CorsConfig {
  @Bean
  public WebMvcConfigurer corsConfigurer() {
    return new WebMvcConfigurer() {
      @Override
      public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
            .allowedOrigins("http://localhost:4200")
            .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS");
      }
    };
  }
}
```
Proyecto Angular para consumir CRUD
