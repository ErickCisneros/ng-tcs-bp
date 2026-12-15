import { TestBed } from '@angular/core/testing';
import { API_BASE_URL, AUTHOR_ID } from './api.config';

describe('api.config', () => {
  it('API_BASE_URL usa el proxy /api en modo desarrollo', () => {
    expect(TestBed.inject(API_BASE_URL)).toBe('/api');
  });

  it('AUTHOR_ID tiene un valor por defecto', () => {
    expect(TestBed.inject(AUTHOR_ID)).toBe('bp-author-001');
  });
});
