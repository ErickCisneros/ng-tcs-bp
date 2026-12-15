import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { API_BASE_URL, AUTHOR_ID } from '../config';

export const authorIdInterceptor: HttpInterceptorFn = (req, next) => {
  const baseUrl = inject(API_BASE_URL);
  const authorId = inject(AUTHOR_ID);

  if (!req.url.startsWith(baseUrl)) {
    return next(req);
  }

  return next(req.clone({ setHeaders: { authorId } }));
};
