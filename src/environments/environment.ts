import { Environment } from './environment.model';

/**
 * Variables de entorno de producción.
 *
 * @remarks
 * En la configuración `development` Angular reemplaza este archivo por
 * `environment.development.ts` (ver `fileReplacements` en `angular.json`).
 */
export const environment: Environment = {
  apiUrl:
    'https://tribu-ti-staffing-desarrollo-afangwbmcrhucqfh.z01.azurefd.net/ipf-msa-productosfinancieros',
  authorId: 'bp-author-001',
};
