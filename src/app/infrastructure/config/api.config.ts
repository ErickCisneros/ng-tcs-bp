import { InjectionToken, isDevMode } from '@angular/core';

const REMOTE_API_URL =
  'https://tribu-ti-staffing-desarrollo-afangwbmcrhucqfh.z01.azurefd.net/ipf-msa-productosfinancieros';

const PROXIED_API_URL = '/api';

export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => (isDevMode() ? PROXIED_API_URL : REMOTE_API_URL),
});

export const AUTHOR_ID = new InjectionToken<string>('AUTHOR_ID', {
  providedIn: 'root',
  factory: () => 'bp-author-001',
});
