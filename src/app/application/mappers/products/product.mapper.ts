import { Injectable } from '@angular/core';
import { ProductEntity, ProductModel } from '@domain';
import { Mapper } from '../mapper';

@Injectable()
export class ProductMapper extends Mapper<ProductEntity, ProductModel> {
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

  private toIsoDate(value: string): string {
    return value.slice(0, 10);
  }
}
