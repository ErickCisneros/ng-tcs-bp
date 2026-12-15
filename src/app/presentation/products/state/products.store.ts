import { Injectable, computed, inject, signal } from '@angular/core';
import { DeleteProductUseCase, GetProductsUseCase } from '@application';
import { ProductModel } from '@domain';
import { finalize } from 'rxjs';

export const PAGE_SIZE_OPTIONS = [5, 10, 20] as const;

@Injectable({ providedIn: 'root' })
export class ProductsStore {
  private readonly getProducts = inject(GetProductsUseCase);
  private readonly deleteProduct = inject(DeleteProductUseCase);

  readonly products = signal<ProductModel[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly searchTerm = signal('');
  readonly pageSize = signal<number>(PAGE_SIZE_OPTIONS[0]);

  readonly pendingDeletion = signal<ProductModel | null>(null);
  readonly deleting = signal(false);
  readonly deleteError = signal<string | null>(null);

  readonly filtered = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    if (!term) {
      return this.products();
    }
    return this.products().filter((product) =>
      [product.id, product.name, product.description].some((value) =>
        value.toLowerCase().includes(term),
      ),
    );
  });

  readonly visible = computed(() => this.filtered().slice(0, this.pageSize()));

  load(): void {
    this.loading.set(true);
    this.error.set(null);

    this.getProducts
      .execute()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (products) => this.products.set(products),
        error: (error: Error) => this.error.set(error.message),
      });
  }

  requestDeletion(product: ProductModel): void {
    this.deleteError.set(null);
    this.pendingDeletion.set(product);
  }

  cancelDeletion(): void {
    if (this.deleting()) {
      return;
    }
    this.pendingDeletion.set(null);
    this.deleteError.set(null);
  }

  confirmDeletion(): void {
    const product = this.pendingDeletion();
    if (!product || this.deleting()) {
      return;
    }

    this.deleting.set(true);
    this.deleteError.set(null);

    this.deleteProduct
      .execute(product.id)
      .pipe(finalize(() => this.deleting.set(false)))
      .subscribe({
        next: () => {
          this.products.update((products) => products.filter(({ id }) => id !== product.id));
          this.pendingDeletion.set(null);
        },
        error: (error: Error) => this.deleteError.set(error.message),
      });
  }
}
