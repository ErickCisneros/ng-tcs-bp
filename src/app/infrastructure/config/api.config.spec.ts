import { TestBed } from '@angular/core/testing';
import { environment } from '@environments/environment';
import { API_BASE_URL, AUTHOR_ID } from './api.config';

describe('api.config', () => {
  it('API_BASE_URL toma la URL del environment', () => {
    expect(TestBed.inject(API_BASE_URL)).toBe(environment.apiUrl);
  });

  it('AUTHOR_ID toma el autor del environment', () => {
    expect(TestBed.inject(AUTHOR_ID)).toBe(environment.authorId);
  });
});
