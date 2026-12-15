import { Injectable } from '@angular/core';
import { ProductEntity, ProductModel } from '@domain';
import { Mapper } from '../mapper';

/**
 * Convierte productos entre la entidad del API ({@link ProductEntity}) y el modelo
 * de dominio ({@link ProductModel}).
 */
@Injectable()
export class ProductMapper extends Mapper<ProductEntity, ProductModel> {
  /**
   * Convierte una entidad del API en un modelo de dominio.
   *
   * @param entity - Producto tal como lo devuelve el API.
   * @returns Modelo de dominio con las fechas normalizadas a `yyyy-MM-dd`.
   */
  mapFrom(entity: ProductEntity): ProductModel {
    return {
      id: entity.id,
      name: entity.name,
      description: entity.description,
      logo: entity.logo,
      releaseDate: this.toIsoDate(entity.date_release),
      revisionDate: this.toIsoDate(entity.date_revision),
    };
  }

  /**
   * Convierte un modelo de dominio en la entidad que espera el API.
   *
   * @param model - Producto del dominio.
   * @returns Entidad lista para enviarse al API.
   */
  mapTo(model: ProductModel): ProductEntity {
    return {
      id: model.id,
      name: model.name,
      description: model.description,
      logo: model.logo,
      date_release: model.releaseDate,
      date_revision: model.revisionDate,
    };
  }

  /**
   * Recorta una fecha ISO (posiblemente con hora) a su parte de fecha.
   *
   * @param value - Fecha en formato ISO 8601.
   * @returns Fecha en formato `yyyy-MM-dd`.
   */
  private toIsoDate(value: string): string {
    return value.slice(0, 10);
  }
}
