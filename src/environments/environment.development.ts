import { Environment } from './environment.model';

/**
 * Variables de entorno de desarrollo (`ng serve`, `ng test`).
 *
 * @remarks
 * Las peticiones van a `/api` y el proxy de desarrollo las redirige:
 * - `npm start` usa `proxy-local.conf.json` (backend local en `localhost:3002`).
 * - `npm run start:remote` usa `proxy.conf.json` (backend remoto).
 */
export const environment: Environment = {
  apiUrl: '/api',
  authorId: 'bp-author-001',
};
