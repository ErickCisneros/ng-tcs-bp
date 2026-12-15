import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { IProductsAdapter } from '@application';
import {
  CreateProductRequest,
  ProductEntity,
  ProductIdRequest,
  UpdateProductRequest,
} from '@domain';
import { Observable, map } from 'rxjs';
import { API_BASE_URL } from '../../config';

interface ApiEnvelope<T> {
  message?: string;
  data: T;
}

const PARTIAL_CONTENT = 206;

@Injectable()
export class ProductsAdapter implements IProductsAdapter {
  private readonly http = inject(HttpClient);
  private readonly endpoint = `${inject(API_BASE_URL)}/bp/products`;

  getAll(): Observable<ProductEntity[]> {
    return this.http
      .get<ProductEntity[] | ApiEnvelope<ProductEntity[]>>(this.endpoint)
      .pipe(map((body) => (Array.isArray(body) ? body : (body?.data ?? []))));
  }

  create(request: CreateProductRequest): Observable<ProductEntity> {
    return this.http
      .post<unknown>(this.endpoint, request, { observe: 'response' })
      .pipe(map((response) => this.toEntity(this.ensureSuccess(response), request)));
  }

  update(request: UpdateProductRequest): Observable<ProductEntity> {
    return this.http
      .put<unknown>(this.endpoint, request, { observe: 'response' })
      .pipe(map((response) => this.toEntity(this.ensureSuccess(response), request)));
  }

  delete({ id }: ProductIdRequest): Observable<void> {
    return this.http
      .delete(this.endpoint, { params: new HttpParams().set('id', id), responseType: 'text' })
      .pipe(map(() => undefined));
  }

  verifyId({ id }: ProductIdRequest): Observable<boolean> {
    return this.http.get<boolean>(`${this.endpoint}/verification`, {
      params: new HttpParams().set('id', id),
    });
  }

  /** El API responde 206 con los errores de validación; HttpClient lo trata como éxito. */
  private ensureSuccess(response: HttpResponse<unknown>): unknown {
    if (response.status !== PARTIAL_CONTENT) {
      return response.body;
    }
    const errors = Object.entries((response.body ?? {}) as Record<string, string>);
    throw new Error(errors.map(([field, message]) => `${field}: ${message}`).join(', '));
  }

  private toEntity(body: unknown, fallback: ProductEntity): ProductEntity {
    const payload = this.extractPayload(body);
    return this.isProductEntity(payload) ? payload : fallback;
  }

  private extractPayload(body: unknown): unknown {
    if (Array.isArray(body)) {
      return body[0];
    }
    if (typeof body === 'object' && body !== null && 'data' in body) {
      return (body as ApiEnvelope<unknown>).data;
    }
    return body;
  }

  private isProductEntity(value: unknown): value is ProductEntity {
    return (
      typeof value === 'object' && value !== null && typeof (value as ProductEntity).id === 'string'
    );
  }
}
