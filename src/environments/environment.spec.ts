import { environment } from './environment';

describe('environment', () => {
  // Los tests usan la configuración `development`, así que este import resuelve a
  // environment.development.ts gracias a `fileReplacements`.
  it('en desarrollo apunta al proxy /api', () => {
    expect(environment.apiUrl).toBe('/api');
  });

  it('define un authorId', () => {
    expect(environment.authorId).toBe('bp-author-001');
  });
});
