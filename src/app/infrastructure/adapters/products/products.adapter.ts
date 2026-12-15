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

/**
 * Envoltorio con el que el API puede devolver los datos.
 *
 * @typeParam T - Tipo de los datos envueltos.
 */
interface ApiEnvelope<T> {
  /** Mensaje informativo opcional del API. */
  message?: string;
  /** Datos de la respuesta. */
  data: T;
}

/** Código HTTP con el que el API devuelve errores de validación. */
const PARTIAL_CONTENT = 206;

/**
 * Implementación HTTP de {@link IProductsAdapter} contra el endpoint `/bp/products`.
 *
 * @remarks
 * Tolera respuestas con o sin {@link ApiEnvelope} y convierte las respuestas `206`
 * (errores de validación) en errores.
 */
@Injectable()
export class ProductsAdapter implements IProductsAdapter {
  private readonly http = inject(HttpClient);
  /** URL completa del recurso de productos. */
  private readonly endpoint = `${inject(API_BASE_URL)}/bp/products`;

  /**
   * Obtiene todos los productos mediante `GET /bp/products`.
   *
   * @returns Observable que emite la lista de productos (vacía si el API no devuelve datos).
   */
  getAll(): Observable<ProductEntity[]> {
    return this.http
      .get<ProductEntity[] | ApiEnvelope<ProductEntity[]>>(this.endpoint)
      .pipe(map((body) => (Array.isArray(body) ? body : (body?.data ?? []))));
  }

  /**
   * Crea un producto mediante `POST /bp/products`.
   *
   * @param request - Datos del producto a crear.
   * @returns Observable que emite el producto creado; si la respuesta no lo incluye, emite `request`.
   * @throws `Error` (emitido en el observable) si el API responde con errores de validación (`206`).
   */
  create(request: CreateProductRequest): Observable<ProductEntity> {
    return this.http
      .post<unknown>(this.endpoint, request, { observe: 'response' })
      .pipe(map((response) => this.toEntity(this.ensureSuccess(response), request)));
  }

  /**
   * Actualiza un producto mediante `PUT /bp/products`.
   *
   * @param request - Datos completos del producto a actualizar.
   * @returns Observable que emite el producto actualizado; si la respuesta no lo incluye, emite `request`.
   * @throws `Error` (emitido en el observable) si el API responde con errores de validación (`206`).
   */
  update(request: UpdateProductRequest): Observable<ProductEntity> {
    return this.http
      .put<unknown>(this.endpoint, request, { observe: 'response' })
      .pipe(map((response) => this.toEntity(this.ensureSuccess(response), request)));
  }

  /**
   * Elimina un producto mediante `DELETE /bp/products?id=...`.
   *
   * @param request - Identificador del producto a eliminar.
   * @returns Observable que se completa cuando el producto ha sido eliminado.
   */
  delete({ id }: ProductIdRequest): Observable<void> {
    return this.http
      .delete(this.endpoint, { params: new HttpParams().set('id', id), responseType: 'text' })
      .pipe(map(() => undefined));
  }

  /**
   * Verifica un identificador mediante `GET /bp/products/verification?id=...`.
   *
   * @param request - Identificador a verificar.
   * @returns Observable que emite `true` si el identificador ya existe.
   */
  verifyId({ id }: ProductIdRequest): Observable<boolean> {
    return this.http.get<boolean>(`${this.endpoint}/verification`, {
      params: new HttpParams().set('id', id),
    });
  }

  /**
   * Valida que la respuesta no contenga errores de validación.
   *
   * @remarks
   * El API responde 206 con los errores de validación; HttpClient lo trata como éxito.
   *
   * @param response - Respuesta HTTP completa.
   * @returns El cuerpo de la respuesta.
   * @throws `Error` con los mensajes `campo: mensaje` separados por comas si el estado es `206`.
   */
  private ensureSuccess(response: HttpResponse<unknown>): unknown {
    if (response.status !== PARTIAL_CONTENT) {
      return response.body;
    }
    const errors = Object.entries((response.body ?? {}) as Record<string, string>);
    throw new Error(errors.map(([field, message]) => `${field}: ${message}`).join(', '));
  }

  /**
   * Extrae el producto del cuerpo de la respuesta.
   *
   * @param body - Cuerpo de la respuesta.
   * @param fallback - Producto a devolver si el cuerpo no contiene uno válido.
   * @returns El producto de la respuesta o `fallback`.
   */
  private toEntity(body: unknown, fallback: ProductEntity): ProductEntity {
    const payload = this.extractPayload(body);
    return this.isProductEntity(payload) ? payload : fallback;
  }

  /**
   * Desenvuelve el contenido útil del cuerpo de la respuesta.
   *
   * @param body - Cuerpo de la respuesta: un arreglo, un {@link ApiEnvelope} o el objeto directo.
   * @returns El primer elemento si es un arreglo, `data` si es un envoltorio, o el propio cuerpo.
   */
  private extractPayload(body: unknown): unknown {
    if (Array.isArray(body)) {
      return body[0];
    }
    if (typeof body === 'object' && body !== null && 'data' in body) {
      return (body as ApiEnvelope<unknown>).data;
    }
    return body;
  }

  /**
   * Type guard que comprueba si un valor tiene forma de {@link ProductEntity}.
   *
   * @param value - Valor a comprobar.
   * @returns `true` si es un objeto con un `id` de tipo texto.
   */
  private isProductEntity(value: unknown): value is ProductEntity {
    return (
      typeof value === 'object' && value !== null && typeof (value as ProductEntity).id === 'string'
    );
  }
}
