/**
 * Punto de entrada de la aplicación.
 *
 * @remarks
 * Arranca el componente raíz {@link App} con la configuración global definida en
 * `app.config.ts`. Cualquier error durante el arranque se registra en consola.
 *
 * @packageDocumentation
 */
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
