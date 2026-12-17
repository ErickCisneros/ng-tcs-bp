# ng-tcs-bp

Aplicación Angular para gestionar productos financieros: listado con búsqueda y paginación, registro, edición y eliminación, sobre el microservicio `ipf-msa-productosfinancieros`.

- Angular 22 (componentes standalone, signals, zoneless)
- Pruebas unitarias con Vitest y jsdom
- ESLint, Prettier, husky y lint-staged
- Español e inglés con ngx-translate

## Requisitos

- Node.js 22 o superior
- npm

```bash
npm install
```

`npm install` también activa el hook de pre-commit (script `prepare`).

## Scripts

| Script                 | Descripción                                                                   |
| ---------------------- | ----------------------------------------------------------------------------- |
| `npm start`            | Servidor de desarrollo con el backend **local** (`proxy-local.conf.json`).    |
| `npm run start:remote` | Servidor de desarrollo con el backend **remoto** (`proxy.conf.json`).         |
| `npm run build`        | Build de producción en `dist/ng-tcs-bp`.                                      |
| `npm run watch`        | Build de desarrollo que se recompila al guardar.                              |
| `npm test`             | Pruebas unitarias en modo observación.                                        |
| `npm run test:ci`      | Pruebas una sola vez con cobertura (mínimo 95%); reporte HTML en `coverage/`. |
| `npm run lint`         | ESLint sobre `src/**/*.ts` y `src/**/*.html`, incluidas las reglas de capas.  |
| `npm run format`       | Formatea todo el proyecto con Prettier.                                       |
| `npm run format:check` | Comprueba el formato sin modificar archivos.                                  |

## Backend y proxies

En desarrollo la aplicación llama siempre a `/api` (`environment.development.ts`) y el proxy de `ng serve` redirige esas peticiones, reescribiendo `/api` a `/ipf-msa-productosfinancieros`:

| Comando                | Proxy                   | Backend                               |
| ---------------------- | ----------------------- | ------------------------------------- |
| `npm start`            | `proxy-local.conf.json` | `http://localhost:3002`               |
| `npm run start:remote` | `proxy.conf.json`       | Servidor remoto de desarrollo (HTTPS) |

La aplicación queda en `http://localhost:4200/`.

En producción no hay proxy: `environment.ts` define la URL completa del microservicio.

### Variables de entorno

Ambos archivos de `src/environments/` cumplen la interfaz `Environment`:

| Variable   | Uso                                               |
| ---------- | ------------------------------------------------- |
| `apiUrl`   | URL base del API (`/api` en desarrollo).          |
| `authorId` | Valor de la cabecera `authorId` que exige el API. |

Se leen a través de los tokens `API_BASE_URL` y `AUTHOR_ID` (`infrastructure/config`), nunca directamente desde los componentes.

## Arquitectura

El código de `src/app` está organizado en capas. Cada capa tiene un alias en `tsconfig.json`:

```text
src/app
├── domain/          @domain          Modelos, entidades, peticiones y respuestas (TypeScript puro)
├── application/     @application     Contratos, casos de uso, repositorios, mappers y reglas de negocio
├── infrastructure/  @infrastructure  Adaptadores HTTP, interceptores, configuración e inyección de dependencias
└── presentation/    @presentation    Componentes, páginas, estado (signals) y validadores de formularios
```

Dirección de las dependencias:

```text
presentation ──► application ──► domain
                     ▲
infrastructure ──────┘  (implementa los contratos de application)
```

- **domain** no depende de ninguna otra capa ni de Angular.
- **application** define contratos (`IProductsAdapter`, `IProductsRepository`, `IProductsInteractor`) como clases abstractas, que sirven también de token de inyección.
- **infrastructure** implementa esos contratos y los registra en `PRODUCTS_IOC` (`app.config.ts`).
- **presentation** solo usa los casos de uso de `@application`; nunca importa de `@infrastructure`.

Flujo de una petición:

```text
Página / Store ─► Caso de uso ─► Interactor ─► Repositorio ─► Adaptador HTTP ─► API
                                                  (ProductMapper: entidad del API ⇄ modelo de dominio)
```

ESLint (`no-restricted-imports` en `eslint.config.js`) hace cumplir estas reglas.

## Idiomas (ES/EN)

La aplicación está en español e inglés con [ngx-translate](https://github.com/ngx-translate/core). El switch **ES/EN** de la cabecera cambia el idioma al instante.

- Las traducciones están en `public/i18n/es.json` y `public/i18n/en.json`, con las mismas claves (p. ej. `products.list.add`).
- `LanguageService` (`presentation/shared/services/language`):
  - arranca en español;
  - guarda la elección en `localStorage` (`bp-language`);
  - actualiza `<html lang>` y el título de la pestaña.
- La app no se muestra hasta cargar el idioma activo (`provideAppInitializer`), para que nunca aparezcan claves sin traducir.
- Los mensajes que se generan en código (errores HTTP, validaciones, notificaciones) son **claves de traducción** que se traducen en la plantilla con el pipe `translate`. Así también cambian de idioma si ya están en pantalla.
- El formato de las fechas (`dd/MM/yyyy`) no cambia con el idioma.

Para añadir un texto, agrega la clave en **ambos** JSON y úsala con `{{ 'clave' | translate }}`. En las pruebas, `src/testing/test-providers.ts` carga los JSON reales en español, así que las aserciones validan los textos.

## Convenciones

### Nombres de archivos

| Tipo          | Archivo                                          | Clase / símbolo     |
| ------------- | ------------------------------------------------ | ------------------- |
| Componente    | `{nombre}.component.ts/html/scss`                | `{Nombre}Component` |
| Página (ruta) | `{nombre}.page.ts/html/scss`                     | `{Nombre}Page`      |
| Servicio      | `{nombre}.service.ts`                            | `{Nombre}Service`   |
| Estado        | `{nombre}.store.ts`                              | `{Nombre}Store`     |
| Caso de uso   | `{accion}.usecase.ts`                            | `{Accion}UseCase`   |
| Pruebas       | `{archivo}.spec.ts`, junto al archivo que prueba |                     |

El componente raíz se mantiene como `app.ts` (`App`), tal como lo genera Angular CLI.

### Barriles (`index.ts`)

Cada carpeta expone su contenido a través de un `index.ts`, y las importaciones pasan siempre por los barriles:

- Dentro de la misma feature: ruta relativa al barril (`../../state`, `../../components`).
- Entre módulos o capas: alias (`@application`, `@presentation/shared`).
- Las pruebas importan directamente el archivo que prueban (`./products.store`).

Dos excepciones, para no romper la carga diferida:

- Las rutas diferidas (`products.routes.ts`) importan cada página desde su archivo, y `products/index.ts` no reexporta `pages`.
- `app.ts` importa el snackbar desde `@presentation/shared/components/snackbar`: el barril completo `@presentation/shared` arrastraría todos los componentes compartidos al bundle inicial.

### Estilo de código

- Componentes standalone con `ChangeDetectionStrategy.OnPush` y signals (`input`, `output`, `computed`).
- Documentación TSDoc en español.
- Prettier y ESLint se aplican automáticamente en cada commit (husky y lint-staged).

## Calidad

El workflow de GitHub Actions (`.github/workflows/ci.yml`) se ejecuta en cada pull request y en cada push a `main`:

1. `npm run format:check`
2. `npm run lint`
3. `npm run test:ci` (falla si la cobertura baja del 95%)
4. `npm run build`

El reporte de cobertura se publica como artefacto del workflow.
