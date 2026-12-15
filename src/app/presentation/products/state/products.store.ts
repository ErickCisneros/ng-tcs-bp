import { Injectable, computed, inject, signal } from '@angular/core';
import { DeleteProductUseCase, GetProductsUseCase } from '@application';
import { ProductModel } from '@domain';
import { SnackbarService } from '@presentation/shared/services';
import { finalize } from 'rxjs';

export const PAGE_SIZE_OPTIONS = [5, 10, 20] as const;

@Injectable({ providedIn: 'root' })
export class ProductsStore {
  private readonly getProducts = inject(GetProductsUseCase);
  private readonly deleteProduct = inject(DeleteProductUseCase);
  private readonly snackbar = inject(SnackbarService);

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
      return this.ordered();
    }
    return this.ordered().filter((product) =>
      [product.id, product.name, product.description].some((value) =>
        value.toLowerCase().includes(term),
      ),
    );
  });
  readonly visible = computed(() => this.filtered().slice(0, this.pageSize()));

  private readonly recentIds = signal<string[]>([]);

  private readonly ordered = computed(() => {
    const recent = this.recentIds();
    const rankOf = (id: string): number => {
      const index = recent.indexOf(id);
      return index === -1 ? recent.length : index;
    };
    return [...this.products()].sort((a, b) => rankOf(a.id) - rankOf(b.id));
  });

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
          this.recentIds.update((ids) => ids.filter((id) => id !== product.id));
          this.pendingDeletion.set(null);
          this.snackbar.show(`Producto "${product.name}" eliminado con éxito`);
        },
        error: (error: Error) => this.deleteError.set(error.message),
      });
  }

  markAsRecent(id: string): void {
    this.recentIds.update((ids) => [id, ...ids.filter((recentId) => recentId !== id)]);
  }
}
