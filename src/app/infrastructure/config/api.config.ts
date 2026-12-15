import { InjectionToken } from '@angular/core';

export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () =>
    'https://tribu-ti-staffing-desarrollo-afangwbmcrhucqfh.z01.azurefd.net/ipf-msa-productosfinancieros',
});

export const AUTHOR_ID = new InjectionToken<string>('AUTHOR_ID', {
  providedIn: 'root',
  factory: () => 'bp-author-001',
});
